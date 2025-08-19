const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const mongoose = require('mongoose');

require('dotenv').config();

const app = express();

//处理跨源资源共享
app.use(cors());
//用body-parser解析request里的body数据
app.use(bodyParser.json());

// 设置端口
// const port = process.env.PORT || 3000;


//使用 .env 文件中定义的 DB_URI
const url = process.env.DB_URI;


// 创建 Mongoose 实例并进行数据库连接
mongoose.connect(url, {
  useNewUrlParser: true,
  useUnifiedTopology: true
})
  .then(() => {
    console.log('MongoDB connected successfully');
  })
  .catch(err => {
    console.error('MongoDB connection error:', err);
  });


// 引入路由模块
const lineRouter = require('./routes/chart'); // 确保路径正确
const { router: authRouter } = require('./routes/auth'); // 引入认证路由

// 使用路由
app.use('/api', lineRouter);
app.use('/api/auth', authRouter); // 注册认证路由，添加api前缀


module.exports = app;

