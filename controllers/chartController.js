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
        
        res.json(data);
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
