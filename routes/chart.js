const express = require('express');
const router = express.Router();
const chartController = require('../controllers/chartController');

// 使用处理函数定义路由

// 图表数据路由
// 处理折线图数据的请求
router.get('/line', chartController.getLineChartData);
// 处理对柱状图数据的请求
router.get('/bar', chartController.getBarChartData);
// 处理对饼图数据的请求
router.get('/pie', chartController.getPieChartData);

module.exports = router;
