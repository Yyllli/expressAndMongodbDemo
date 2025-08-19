const Data = require('../models/Chart');

// 获取数据的处理函数
const getData = async (req, res) => {
    try {
        // 从数据库获取数据
        const data = await Data.find({});
        res.json(data);
    } catch (error) {
        console.error('Error fetching data:', error);
        res.status(500).json({ error: 'Internal Server Error' });
    }
};

// 处理 '/line' 路由
const getLineChartData = async (req, res) => {
    try {
        const data = await Data.find({});

        // 为 /line 强制返回 200，并避免 304
        // 1) 设置强制不缓存
        res.set({
            'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
            'Pragma': 'no-cache',
            'Expires': '0',
            'Surrogate-Control': 'no-store',
            // 2) 每次都更新 Last-Modified，确保时间验证不命中
            'Last-Modified': new Date().toUTCString(),
            // 3) 主动设置一个每次都不同的 ETag，避免 If-None-Match 命中
            'ETag': `"${Date.now()}"`
        });

        return res.status(200).json(data);
    } catch (error) {
        console.error('Error fetching line chart data:', error);
        res.status(500).json({ error: 'Internal Server Error' });
    }
};

// 处理 '/bar' 路由
const getBarChartData = async (req, res) => {
    try {
        const data = await Data.find({});
        
        res.json(data);
    } catch (error) {
        console.error('Error fetching bar chart data:', error);
        res.status(500).json({ error: 'Internal Server Error' });
    }
};

// 处理 '/pie' 路由
const getPieChartData = async (req, res) => {
    try {
        const data = await Data.find({});
        const result = data.reduce((acc, item) => {
            acc[item.category] = item.value;
            return acc;
        }, {});
        res.json(result);
    } catch (error) {
        res.status(500).send(error.message);
    }
};

module.exports = {
    getLineChartData,
    getBarChartData,
    getPieChartData
};
