const express = require('express');
const mongoose = require('mongoose');
const app = express();

const url = process.env.DB_URI; // 使用 .env 文件中定义的 DB_URI

//连接到 MongoDB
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

module.exports = mongoose;

