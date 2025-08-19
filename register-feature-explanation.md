# 注册功能详解

## 1. 整体架构思路

### 1.1 分层架构
```
前端/客户端 → 路由层 → 控制器层 → 模型层 → 数据库
```

### 1.2 数据流向
1. **前端发送请求**：POST /api/register
2. **路由接收请求**：routes/chart.js
3. **控制器处理**：controllers/chartController.js
4. **模型操作**：models/User.js
5. **数据库存储**：MongoDB

## 2. 核心组件详解

### 2.1 User模型 (models/User.js)

#### 字段设计
```javascript
const userSchema = new mongoose.Schema({
    username: {
        type: String,
        required: [true, '用户名是必填项'],
        unique: true,           // 唯一性约束
        trim: true,            // 自动去除空格
        minlength: [3, '用户名至少3个字符'],
        maxlength: [20, '用户名最多20个字符'],
        match: [/^[a-zA-Z0-9_]+$/, '用户名只能包含字母、数字和下划线']
    },
    email: {
        type: String,
        required: [true, '邮箱是必填项'],
        unique: true,          // 唯一性约束
        lowercase: true,       // 自动转小写
        match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, '请输入有效的邮箱地址']
    },
    password: {
        type: String,
        required: [true, '密码是必填项'],
        minlength: [6, '密码至少6个字符'],
        select: false          // 查询时不返回密码字段
    }
});
```

#### 密码加密中间件
```javascript
userSchema.pre('save', async function(next) {
    // 只有当密码被修改时才重新加密
    if (!this.isModified('password')) return next();
    
    try {
        const salt = await bcrypt.genSalt(12);        // 生成盐值
        this.password = await bcrypt.hash(this.password, salt); // 加密密码
        next();
    } catch (error) {
        next(error);
    }
});
```

#### 密码验证方法
```javascript
userSchema.methods.comparePassword = async function(candidatePassword) {
    try {
        return await bcrypt.compare(candidatePassword, this.password);
    } catch (error) {
        throw new Error('密码验证失败');
    }
};
```

### 2.2 注册控制器 (controllers/chartController.js)

#### 注册函数结构
```javascript
const register = async (req, res) => {
    try {
        // 1. 数据提取和验证
        // 2. 重复性检查
        // 3. 用户创建
        // 4. 数据保存
        // 5. 成功响应
    } catch (error) {
        // 错误处理
    }
};
```

#### 详细步骤解析

**步骤1：数据提取和验证**
```javascript
const { username, email, password } = req.body;

// 必填字段检查
if (!username || !email || !password) {
    return res.status(400).json({
        success: false,
        message: '用户名、邮箱和密码都是必填项'
    });
}
```

**步骤2：重复性检查**
```javascript
// 检查用户名是否已存在
const existingUserByUsername = await User.findOne({ username });
if (existingUserByUsername) {
    return res.status(409).json({
        success: false,
        message: '用户名已存在，请选择其他用户名'
    });
}

// 检查邮箱是否已存在
const existingUserByEmail = await User.findOne({ email });
if (existingUserByEmail) {
    return res.status(409).json({
        success: false,
        message: '邮箱已被注册，请使用其他邮箱'
    });
}
```

**步骤3：用户创建和保存**
```javascript
// 创建新用户
const newUser = new User({
    username,
    email,
    password // 密码会在保存时自动加密
});

// 保存用户到数据库
await newUser.save();
```

**步骤4：成功响应**
```javascript
res.status(201).json({
    success: true,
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
```

### 2.3 错误处理机制

#### 验证错误处理
```javascript
if (error.name === 'ValidationError') {
    const validationErrors = Object.values(error.errors).map(err => err.message);
    return res.status(400).json({
        success: false,
        message: '数据验证失败',
        errors: validationErrors
    });
}
```

#### 重复键错误处理
```javascript
if (error.code === 11000) {
    const field = Object.keys(error.keyPattern)[0];
    const fieldName = field === 'username' ? '用户名' : '邮箱';
    return res.status(409).json({
        success: false,
        message: `${fieldName}已存在，请使用其他${fieldName}`
    });
}
```

## 3. 路由配置

### 3.1 路由定义 (routes/chart.js)
```javascript
// 认证相关路由
router.post('/register', chartController.register);
router.post('/login', chartController.login);
```

### 3.2 路由访问
- **注册路由**：POST http://127.0.0.1:3000/api/register
- **登录路由**：POST http://127.0.0.1:3000/api/login

## 4. 使用示例

### 4.1 注册请求示例
```bash
curl -X POST http://127.0.0.1:3000/api/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "testuser",
    "email": "test@example.com",
    "password": "123456"
  }'
```

### 4.2 注册响应示例
```json
{
  "success": true,
  "message": "注册成功",
  "data": {
    "id": "60f7b3b3b3b3b3b3b3b3b3b3",
    "username": "testuser",
    "email": "test@example.com",
    "status": "active",
    "role": "user",
    "createdAt": "2023-01-01T00:00:00.000Z"
  }
}
```

### 4.3 错误响应示例
```json
{
  "success": false,
  "message": "用户名已存在，请选择其他用户名"
}
```

## 5. 安全考虑

### 5.1 密码安全
- **加密存储**：使用bcrypt加密，盐值复杂度为12
- **不返回密码**：查询时不返回密码字段
- **密码验证**：登录时使用bcrypt.compare验证

### 5.2 数据验证
- **输入验证**：检查必填字段、格式验证
- **重复检查**：确保用户名和邮箱唯一性
- **长度限制**：用户名3-20字符，密码至少6字符

### 5.3 错误处理
- **友好错误信息**：提供用户友好的错误提示
- **错误分类**：区分验证错误、重复错误、服务器错误
- **日志记录**：记录错误信息便于调试

## 6. 扩展功能

### 6.1 可以添加的功能
- **邮箱验证**：发送验证邮件
- **手机验证**：发送短信验证码
- **密码强度检查**：检查密码复杂度
- **用户头像**：上传用户头像
- **用户资料**：扩展用户信息字段

### 6.2 性能优化
- **索引优化**：为用户名和邮箱创建索引
- **查询优化**：使用select控制返回字段
- **缓存策略**：对用户信息进行缓存

## 7. 测试建议

### 7.1 功能测试
- 正常注册流程
- 重复用户名注册
- 重复邮箱注册
- 无效数据注册
- 边界值测试

### 7.2 安全测试
- SQL注入测试
- XSS攻击测试
- 密码强度测试
- 会话管理测试

## 8. 总结

注册功能的核心要点：

1. **数据验证**：确保输入数据的完整性和有效性
2. **重复检查**：避免用户名和邮箱重复
3. **密码加密**：使用bcrypt安全存储密码
4. **错误处理**：提供友好的错误信息
5. **响应格式**：统一的API响应格式
6. **安全考虑**：防止常见的安全漏洞

这个注册功能提供了完整的用户注册流程，包括数据验证、错误处理、安全存储等关键功能。 