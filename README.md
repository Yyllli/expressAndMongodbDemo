<div align="center">
<br/>
<br/>
  <h1 algin="center">
    NodeChart
  </h1>
</div>

#### 项目说明

```NodeChart```是基于 ```Nodejs```，```Vue3``` 做的图表数据可视化页面。
[前端项目地址](https://gitee.com/qwer6426/nodechart-vue3).



#### 本地运行

下载源码

```sh
前端源码
git clone https://gitee.com/qwer6426/nodechart-vue3.git
后端源码
git clone https://gitee.com/qwer6426/nodechart.git
```

前端

```sh
# 安装依赖包
npm i
# 本地运行
npm run serve
```

后端

> 后端需要 ```MongoDB``` ，先启动mongodb服务，然后在终端使用node seed.js自动往mongodb数据库中创建数据库，插入数据。

**环境变量配置**

1. 复制 `.env.example` 文件为 `.env`
2. 配置以下环境变量：
   - `DB_URI`: MongoDB 数据库连接地址
   - `JWT_SECRET`: JWT 密钥（用于生成和验证 token）
   - `WECHAT_APPID`: 微信小程序 AppID（在小程序管理后台获取）
   - `WECHAT_SECRET`: 微信小程序 AppSecret（在小程序管理后台获取）

```sh
# 安装依赖包
npm i
# 本地运行
npm start
```

启动好前、后端后，浏览器访问 <http://localhost:7777> 即可打开页面

#### 微信小程序登录接口

**接口地址**: `POST /api/auth/wechat/login`

**请求参数**:
```json
{
  "code": "微信 wx.login() 获取的 code",
  "nickname": "用户昵称（可选）",
  "avatarUrl": "用户头像URL（可选）"
}
```

**响应示例**:
```json
{
  "code": 200,
  "message": "微信登录成功",
  "token": "JWT token",
  "expiresIn": "24h",
  "data": {
    "id": "用户ID",
    "openid": "微信openid",
    "loginType": "wechat",
    "wechatNickname": "用户昵称",
    "avatarUrl": "头像URL",
    "status": "active",
    "role": "user",
    "lastLoginAt": "最后登录时间",
    "createdAt": "创建时间"
  }
}
```

**小程序前端调用示例**:
```javascript
// 微信小程序前端代码
wx.login({
  success: (res) => {
    if (res.code) {
      // 调用后端登录接口
      wx.request({
        url: 'https://your-api-domain.com/api/auth/wechat/login',
        method: 'POST',
        data: {
          code: res.code,
          nickname: '用户昵称',  // 可选，可以从 wx.getUserProfile 获取
          avatarUrl: '头像URL'   // 可选，可以从 wx.getUserProfile 获取
        },
        success: (response) => {
          if (response.data.code === 200) {
            // 保存 token
            wx.setStorageSync('token', response.data.token);
            // 保存用户信息
            wx.setStorageSync('userInfo', response.data.data);
            console.log('登录成功', response.data);
          }
        }
      });
    }
  }
});
```

#### 效果图

![image](./public/images/zhexiantu.png)

![image](./public/images/zhuzhuangtu.png)

![image](./public/images/bingtu.png)


