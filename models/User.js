/**
 * 用户模型文件
 * 用于用户注册、登录等用户管理功能
 */

const mongoose = require('mongoose');

/**
 * 用户数据模式
 * 定义用户数据的结构和验证规则
 */
const userSchema = new mongoose.Schema({
    // 用户名（微信登录时可选）
    username: {
        type: String,
        required: function() {
            return this.loginType === 'password'; // 仅密码登录时必填
        },
        unique: true,  // 唯一性约束
        sparse: true,  // 允许多个 null 值
        trim: true,    // 去除空格
        minlength: [3, '用户名至少3个字符'],
        maxlength: [20, '用户名最多20个字符'],
        match: [/^[a-zA-Z0-9_]+$/, '用户名只能包含字母、数字和下划线']  // 正则表达式验证
    },
    
    // 邮箱（微信登录时可选）
    email: {
        type: String,
        required: function() {
            return this.loginType === 'password'; // 仅密码登录时必填
        },
        unique: true,  // 唯一性约束
        sparse: true,  // 允许多个 null 值
        lowercase: true,  // 转换为小写
        trim: true,  // 去除空格
        match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, '请输入有效的邮箱地址']
    },
    
    // 密码（加密存储，微信登录时可选）
    password: {
        type: String,
        required: function() {
            return this.loginType === 'password'; // 仅密码登录时必填
        },
        minlength: [6, '密码至少6个字符'],
        select: false // 查询时默认不返回密码字段
    },
    
    // 登录方式：'password' 或 'wechat'
    loginType: {
        type: String,
        enum: ['password', 'wechat'],
        default: 'password'
    },
    
    // 微信 OpenID（微信登录时必填）
    openid: {
        type: String,
        unique: true,
        sparse: true,  // 允许多个 null 值
        trim: true
    },
    
    // 微信 UnionID（可选，同一微信开放平台账号下的应用，用户 unionid 是唯一的）
    unionid: {
        type: String,
        sparse: true,
        trim: true
    },
    
    // 微信昵称
    wechatNickname: {
        type: String,
        trim: true,
        maxlength: [50, '昵称最多50个字符']
    },
    
    // 微信头像URL
    avatarUrl: {
        type: String,
        trim: true
    },
    
    // 用户状态，提供账户生命周期管理，防止账户滥用
    status: {
        type: String,
        enum: ['active', 'inactive', 'banned'],
        default: 'active'
    },
    
    // 用户角色，配置权限
    role: {
        type: String,
        enum: ['user', 'admin', 'moderator'],
        default: 'user'
    },
    
    // 最后登录时间，提供安全监控和用户体验优化
    lastLoginAt: {
        type: Date,
        default: null
    }
}, {
    timestamps: true, // 自动添加 createdAt 和 updatedAt 字段
    collection: 'users'  // 指定集合名称
});

// 创建索引
userSchema.index({ username: 1 });
userSchema.index({ email: 1 });
userSchema.index({ openid: 1 }); // 微信 openid 索引
userSchema.index({ unionid: 1 }); // 微信 unionid 索引
userSchema.index({ status: 1 });


/**
 * 实例方法：获取用户信息（不包含密码）
 * @returns {Object} - 用户信息对象
 */
userSchema.methods.toJSON = function() {
    const userObject = this.toObject();
    delete userObject.password; // 删除密码字段
    return userObject;
};

/**
 * 静态方法：根据用户名查找用户
 * @param {string} username - 用户名
 * @returns {Promise<Object>} - 用户对象
 */
userSchema.statics.findByUsername = function(username) {
    return this.findOne({ username }).select('+password');
};

/**
 * 静态方法：根据邮箱查找用户
 * @param {string} email - 邮箱
 * @returns {Promise<Object>} - 用户对象
 */
userSchema.statics.findByEmail = function(email) {
    return this.findOne({ email }).select('+password');
};

/**
 * 静态方法：根据微信 openid 查找用户
 * @param {string} openid - 微信 openid
 * @returns {Promise<Object>} - 用户对象
 */
userSchema.statics.findByOpenid = function(openid) {
    return this.findOne({ openid });
};

/**
 * 静态方法：根据微信 unionid 查找用户
 * @param {string} unionid - 微信 unionid
 * @returns {Promise<Object>} - 用户对象
 */
userSchema.statics.findByUnionid = function(unionid) {
    return this.findOne({ unionid });
};

const User = mongoose.model('User', userSchema);

module.exports = User; 