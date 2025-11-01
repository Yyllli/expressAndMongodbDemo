const express = require('express');
const router = express.Router();
const User = require('../models/User');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const axios = require('axios');

// JWT 密钥（在生产环境中应该放在环境变量中）
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-here';
const JWT_EXPIRES_IN = '24h'; // Token 有效期24小时

// 微信小程序配置
const WECHAT_APPID = process.env.WECHAT_APPID || '';
const WECHAT_SECRET = process.env.WECHAT_SECRET || '';
const WECHAT_LOGIN_URL = 'https://api.weixin.qq.com/sns/jscode2session';

/**
 * 密码加密工具（与前端保持一致）
 */
class PasswordCrypto {
    /**
     * 使用 SHA256 加密密码
     * @param {string} password 明文密码
     * @param {string} salt 盐值（可选，增加安全性）
     * @returns {string} 加密后的密码
     */
    static encryptPassword(password, salt = 'default_salt') {
        const saltedPassword = password + salt;
        return crypto.createHash('sha256').update(saltedPassword).digest('hex');
    }

    /**
     * 使用 MD5 加密密码（兼容性更好，但安全性较低）
     * @param {string} password 明文密码
     * @param {string} salt 盐值（可选）
     * @returns {string} 加密后的密码
     */
    static encryptPasswordMD5(password, salt = 'default_salt') {
        const saltedPassword = password + salt;
        return crypto.createHash('md5').update(saltedPassword).digest('hex');
    }

    /**
     * 生成随机盐值
     * @param {number} length 盐值长度
     * @returns {string} 随机盐值
     */
    static generateSalt(length = 16) {
        return crypto.randomBytes(length).toString('hex');
    }
}

/**
 * JWT Token 验证中间件
 * 用于保护需要认证的接口
 */
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN
    
    if (!token) {
        return res.status(401).json({
            code: 401,
            message: '访问令牌缺失，请先登录',
            data: null
        });
    }
    
    jwt.verify(token, JWT_SECRET, (err, user) => {
        if (err) {
            return res.status(403).json({
                code: 403,
                message: '访问令牌无效或已过期，请重新登录',
                data: null
            });
        }
        
        req.user = user; // 将用户信息添加到请求对象中
        next();
    });
};

/**
 * 智能认证接口
 * 自动判断用户是否已注册：
 * - 如果用户不存在，自动注册
 * - 如果用户已存在，验证密码进行登录
 */
router.post('/', async (req, res) => {
    try {
        const { username, email, password } = req.body;
        
        // 1. 数据验证
        if (!username || !email || !password) {
            return res.status(200).json({
                code: 400,
                message: '用户名、邮箱和密码都是必填项',
                data: null
            });
        }
        
        // 2. 检查用户是否已存在（通过用户名或邮箱）
        const existingUser = await User.findOne({
            $or: [
                { username: username },
                { email: email }
            ]
        }).select('+password'); // 包含密码字段用于验证
        
        if (existingUser) {
            // 用户已存在，执行登录逻辑
            return await handleLogin(req, res, existingUser, password);
        } else {
            // 用户不存在，执行注册逻辑
            return await handleRegister(req, res, username, email, password);
        }
        
    } catch (error) {
        console.error('认证错误:', error);
        res.status(200).json({
            code: 500,
            message: '服务器内部错误，请稍后重试',
            data: null
        });
    }
});

/**
 * 处理登录逻辑
 */
async function handleLogin(req, res, user, password) {
    try {
        // 1. 检查用户状态
        if (user.status !== 'active') {
            return res.status(200).json({
                code: 403,
                message: '账号已被禁用，请联系管理员',
                data: null
            });
        }
        
        // 2. 验证密码（使用前端加密方式）
        const encryptedPassword = PasswordCrypto.encryptPassword(password);
        if (user.password !== encryptedPassword) {
            return res.status(200).json({
                code: 401,
                message: '密码错误，登录失败',
                data: null
            });
        }
        
        // 3. 更新最后登录时间
        user.lastLoginAt = new Date();
        await user.save();
        
        // 4. 生成 JWT token
        const token = jwt.sign(
            {
                id: user._id,
                username: user.username,
                email: user.email,
                role: user.role
            },
            JWT_SECRET,
            { expiresIn: JWT_EXPIRES_IN }
        );

        // 5. 返回登录成功响应（包含token）
        res.status(200).json({
            code: 200,
            message: '登录成功',
            action: 'login',
            token: token,
            expiresIn: JWT_EXPIRES_IN,
            data: {
                id: user._id,
                username: user.username,
                email: user.email,
                status: user.status,
                role: user.role,
                lastLoginAt: user.lastLoginAt,
                createdAt: user.createdAt
            }
        });
        
    } catch (error) {
        console.error('登录处理错误:', error);
        res.status(200).json({
            code: 500,
            message: '登录处理失败，请稍后重试',
            data: null
        });
    }
}

/**
 * 处理注册逻辑
 */
async function handleRegister(req, res, username, email, password) {
    try {
        // 1. 创建新用户（使用前端加密方式）
        const newUser = new User({
            username,
            email,
            password: PasswordCrypto.encryptPassword(password) // 使用 SHA256 加密
        });
        
        // 2. 保存用户到数据库
        await newUser.save();
        
        // 3. 返回注册成功响应
        res.status(200).json({
            code: 200,
            message: '注册成功',
            action: 'register',
            data: {
                id: newUser._id,
                username: newUser.username,
                email: newUser.email,
                status: newUser.status,
                role: newUser.role,
                createdAt: newUser.createdAt
            }
        });
        
    } catch (error) {
        console.error('注册处理错误:', error);
        
        // 处理Mongoose验证错误
        if (error.name === 'ValidationError') {
            const validationErrors = Object.values(error.errors).map(err => err.message);
            return res.status(200).json({
                code: 400,
                message: '数据验证失败',
                errors: validationErrors,
                data: null
            });
        }
        
        // 处理重复键错误
        if (error.code === 11000) {
            const field = Object.keys(error.keyPattern)[0];
            const fieldName = field === 'username' ? '用户名' : '邮箱';
            return res.status(200).json({
                code: 400,
                message: `${fieldName}已存在，请使用其他${fieldName}`,
                data: null
            });
        }
        
        res.status(200).json({
            code: 500,
            message: '注册失败，请稍后重试',
            data: null
        });
    }
}

/**
 * 传统的注册接口（保留兼容性）
 */
router.post('/register', async (req, res) => {
    try {
        const { username, email, password } = req.body;
        
        if (!username || !email || !password) {
            return res.status(200).json({
                code: 400,
                message: '用户名、邮箱和密码都是必填项',
                data: null
            });
        }
        
        // 检查用户是否已存在
        const existingUser = await User.findOne({
            $or: [
                { username: username },
                { email: email }
            ]
        });
        
        if (existingUser) {
            return res.status(200).json({
                code: 400,
                message: '用户名或邮箱已存在',
                data: null
            });
        }
        
        // 创建新用户（使用前端加密方式）
        const newUser = new User({ 
            username, 
            email, 
            password: PasswordCrypto.encryptPassword(password) // 使用 SHA256 加密
        });
        await newUser.save();
        
        res.status(200).json({
            code: 200,
            message: '注册成功',
            data: {
                id: newUser._id,
                username: newUser.username,
                email: newUser.email,
                status: newUser.status,
                role: newUser.role,
                createdAt: newUser.createdAt
            }
        });
        
    } catch (error) {
        console.error('注册错误:', error);
        res.status(200).json({
            code: 500,
            message: '注册失败，请稍后重试',
            data: null
        });
    }
});

/**
 * 传统的登录接口（保留兼容性）
 */
router.post('/login', async (req, res) => {
    try {
        const { username, password } = req.body;
        
        if (!username || !password) {
            return res.status(200).json({
                code: 400,
                message: '用户名和密码都是必填项',
                data: null
            });
        }
        
        // 查找用户
        const user = await User.findByUsername(username);
        if (!user) {
            return res.status(200).json({
                code: 401,
                message: '用户名或密码错误',
                data: null
            });
        }
        
        // 检查用户状态
        if (user.status !== 'active') {
            return res.status(200).json({
                code: 403,
                message: '账号已被禁用，请联系管理员',
                data: null
            });
        }
        
        // 验证密码（使用前端加密方式）
        const encryptedPassword = PasswordCrypto.encryptPassword(password);
        if (user.password !== encryptedPassword) {
            return res.status(200).json({
                code: 401,
                message: '用户名或密码错误',
                data: null
            });
        }
        
        // 更新最后登录时间
        user.lastLoginAt = new Date();
        await user.save();
        
        // 生成 JWT token
        const token = jwt.sign(
            {
                id: user._id,
                username: user.username,
                email: user.email,
                role: user.role
            },
            JWT_SECRET,
            { expiresIn: JWT_EXPIRES_IN }
        );
        
        res.status(200).json({
            code: 200,
            message: '登录成功',
            token: token,
            expiresIn: JWT_EXPIRES_IN,
            data: {
                id: user._id,
                username: user.username,
                email: user.email,
                status: user.status,
                role: user.role,
                lastLoginAt: user.lastLoginAt
            }
        });
        
    } catch (error) {
        console.error('登录错误:', error);
        res.status(200).json({
            code: 500,
            message: '登录失败，请稍后重试',
            data: null
        });
    }
});

/**
 * 获取当前用户信息（需要token验证）
 */
router.get('/me', authenticateToken, async (req, res) => {
    try {
        const user = await User.findById(req.user.id);
        if (!user) {
            return res.status(404).json({
                code: 404,
                message: '用户不存在',
                data: null
            });
        }
        
        res.status(200).json({
            code: 200,
            message: '获取用户信息成功',
            data: {
                id: user._id,
                username: user.username,
                email: user.email,
                loginType: user.loginType,
                openid: user.openid,
                wechatNickname: user.wechatNickname,
                avatarUrl: user.avatarUrl,
                status: user.status,
                role: user.role,
                lastLoginAt: user.lastLoginAt,
                createdAt: user.createdAt
            }
        });
        
    } catch (error) {
        console.error('获取用户信息错误:', error);
        res.status(500).json({
            code: 500,
            message: '获取用户信息失败，请稍后重试',
            data: null
        });
    }
});

/**
 * 微信小程序登录接口
 * 前端通过 wx.login() 获取 code，然后调用此接口
 * POST /api/auth/wechat/login
 * Body: { code: string, nickname?: string, avatarUrl?: string }
 */
router.post('/wechat/login', async (req, res) => {
    try {
        const { code, nickname, avatarUrl } = req.body;
        
        // 1. 验证必填参数
        if (!code) {
            return res.status(200).json({
                code: 400,
                message: '微信登录code是必填项',
                data: null
            });
        }
        
        // 2. 验证微信配置
        if (!WECHAT_APPID || !WECHAT_SECRET) {
            console.error('微信小程序配置缺失：WECHAT_APPID 或 WECHAT_SECRET');
            return res.status(200).json({
                code: 500,
                message: '微信登录服务配置错误，请联系管理员',
                data: null
            });
        }
        
        // 3. 使用 code 向微信服务器换取 openid 和 session_key
        const wechatResponse = await axios.get(WECHAT_LOGIN_URL, {
            params: {
                appid: WECHAT_APPID,
                secret: WECHAT_SECRET,
                js_code: code,
                grant_type: 'authorization_code'
            },
            timeout: 10000 // 10秒超时
        });
        
        const { openid, session_key, unionid, errcode, errmsg } = wechatResponse.data;
        
        // 4. 处理微信返回的错误
        if (errcode) {
            console.error('微信登录接口返回错误:', errcode, errmsg);
            return res.status(200).json({
                code: 400,
                message: `微信登录失败：${errmsg || '未知错误'}`,
                data: null
            });
        }
        
        if (!openid) {
            return res.status(200).json({
                code: 400,
                message: '获取微信用户信息失败',
                data: null
            });
        }
        
        // 5. 查找或创建用户
        let user = await User.findByOpenid(openid);
        
        if (user) {
            // 用户已存在，更新登录信息
            user.lastLoginAt = new Date();
            if (nickname) user.wechatNickname = nickname;
            if (avatarUrl) user.avatarUrl = avatarUrl;
            if (unionid && !user.unionid) user.unionid = unionid;
            await user.save();
        } else {
            // 用户不存在，创建新用户
            // 如果没有 unionid，尝试通过 unionid 查找（防止同一用户在不同小程序中有不同账户）
            if (unionid) {
                const existingUserByUnionid = await User.findByUnionid(unionid);
                if (existingUserByUnionid) {
                    // 更新已有用户的 openid
                    existingUserByUnionid.openid = openid;
                    existingUserByUnionid.lastLoginAt = new Date();
                    if (nickname) existingUserByUnionid.wechatNickname = nickname;
                    if (avatarUrl) existingUserByUnionid.avatarUrl = avatarUrl;
                    await existingUserByUnionid.save();
                    user = existingUserByUnionid;
                }
            }
            
            // 如果仍然没有用户，创建新用户
            if (!user) {
                user = new User({
                    loginType: 'wechat',
                    openid: openid,
                    unionid: unionid || undefined,
                    wechatNickname: nickname || '微信用户',
                    avatarUrl: avatarUrl || undefined,
                    lastLoginAt: new Date()
                });
                await user.save();
            }
        }
        
        // 6. 检查用户状态
        if (user.status !== 'active') {
            return res.status(200).json({
                code: 403,
                message: '账号已被禁用，请联系管理员',
                data: null
            });
        }
        
        // 7. 生成 JWT token
        const token = jwt.sign(
            {
                id: user._id,
                openid: user.openid,
                loginType: user.loginType,
                role: user.role
            },
            JWT_SECRET,
            { expiresIn: JWT_EXPIRES_IN }
        );
        
        // 8. 返回登录成功响应
        res.status(200).json({
            code: 200,
            message: '微信登录成功',
            token: token,
            expiresIn: JWT_EXPIRES_IN,
            data: {
                id: user._id,
                openid: user.openid,
                loginType: user.loginType,
                wechatNickname: user.wechatNickname,
                avatarUrl: user.avatarUrl,
                status: user.status,
                role: user.role,
                lastLoginAt: user.lastLoginAt,
                createdAt: user.createdAt
            }
        });
        
    } catch (error) {
        console.error('微信登录错误:', error);
        
        // 处理网络错误
        if (error.response) {
            return res.status(200).json({
                code: 500,
                message: '微信服务器请求失败，请稍后重试',
                data: null
            });
        }
        
        // 处理其他错误
        if (error.code === 'ECONNABORTED') {
            return res.status(200).json({
                code: 500,
                message: '微信服务器请求超时，请稍后重试',
                data: null
            });
        }
        
        res.status(200).json({
            code: 500,
            message: '微信登录失败，请稍后重试',
            data: null
        });
    }
});

module.exports = {
    router,
    authenticateToken
}; 