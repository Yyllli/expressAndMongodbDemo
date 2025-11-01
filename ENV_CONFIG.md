# 环境变量配置说明

请复制并创建 `.env` 文件，配置以下环境变量：

## 必需配置

### MongoDB 数据库
```
DB_URI=mongodb://localhost:27017/your-database-name
```

### JWT 密钥
```
JWT_SECRET=your-secret-key-here
```
> 建议使用复杂随机字符串，不要使用默认值

## 微信小程序配置

> 需要在微信小程序管理后台获取：https://mp.weixin.qq.com/
> 
> 路径：开发 -> 开发设置 -> AppID(小程序ID) 和 AppSecret(小程序密钥)

```
WECHAT_APPID=your-wechat-appid
WECHAT_SECRET=your-wechat-secret
```

## 完整示例

```env
# MongoDB 数据库连接地址
DB_URI=mongodb://localhost:27017/nodechart

# JWT 密钥（用于生成和验证 token）
JWT_SECRET=your-very-complex-secret-key-here-change-in-production

# 微信小程序配置
WECHAT_APPID=wx1234567890abcdef
WECHAT_SECRET=your-wechat-app-secret-here
```

## 注意事项

1. `.env` 文件包含敏感信息，**不要提交到 Git 仓库**
2. 生产环境应使用更强的 JWT_SECRET
3. 微信小程序的 AppSecret 不要泄露
4. 如果不需要微信登录功能，可以不配置 `WECHAT_APPID` 和 `WECHAT_SECRET`，但微信登录接口将无法使用

