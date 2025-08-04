// const mongoose = require('mongoose');
// const Data = require('./models/Chart'); // 确保路径正确

// mongoose.connect('mongodb://localhost:27017/mydatabase', {
//     useNewUrlParser: true,
//     useUnifiedTopology: true
// });

// const data = {
//     '2023-01-01': 1200,
//     '2023-02-01': 1150,
//     '2023-03-01': 1400,
//     '2023-04-01': 1600,
//     '2023-05-01': 1700,
//     '2023-06-01': 1800,
//     '2023-07-01': 2000,
//     '2023-08-01': 2100,
//     '2023-09-01': 2000,
//     '2023-10-01': 1900,
//     '2023-11-01': 1700,
//     '2023-12-01': 1600,
//     '2024-01-01': 1800,
//     '2024-02-01': 1750,
//     '2024-03-01': 1900,
//     '2024-04-01': 2000,
//     '2024-05-01': 2100,
//     '2024-06-01': 2200,
//     '2024-07-01': 2400,
//     '2024-08-01': 2500,
//     '2024-09-01': 2300,
//     '2024-10-01': 2200,
//     '2024-11-01': 2000,
//     '2024-12-01': 1900
// };

// const seedData = async () => {
//     for (const [date, value] of Object.entries(data)) {
//         await Data.updateOne(
//             { date: new Date(date) },
//             { value },
//             { upsert: true }
//         );
//     }
//     console.log('Data seeded successfully');
//     mongoose.connection.close();
// };

// seedData();



// const mongoose = require('mongoose');
// const Data = require('./models/Chart'); // 确保路径正确

// mongoose.connect('mongodb://localhost:27017/mydatabase', {
//     useNewUrlParser: true,
//     useUnifiedTopology: true
// });

// const data = {
//     '2023-01-01': 1200,
//     '2023-02-01': 1150,
//     '2023-03-01': 1400,
//     '2023-04-01': 1600,
//     '2023-05-01': 1700,
//     '2023-06-01': 1800,
//     '2023-07-01': 2000,
//     '2023-08-01': 2100,
//     '2023-09-01': 2000,
//     '2023-10-01': 1900,
//     '2023-11-01': 1700,
//     '2023-12-01': 1600,
//     '2024-01-01': 1800,
//     '2024-02-01': 1750,
//     '2024-03-01': 1900,
//     '2024-04-01': 2000,
//     '2024-05-01': 2100,
//     '2024-06-01': 2200,
//     '2024-07-01': 2400,
//     '2024-08-01': 2500,
//     '2024-09-01': 2300,
//     '2024-10-01': 2200,
//     '2024-11-01': 2000,
//     '2024-12-01': 1900
// };

// const seedData = async () => {
//     for (const [date, value] of Object.entries(data)) {
//         await Data.updateOne(
//             { category: date }, // 使用 date 作为 category
//             { value },
//             { upsert: true }
//         );
//     }
//     console.log('Data seeded successfully');
//     mongoose.connection.close();
// };

// seedData();

const mongoose = require('mongoose');
const Data = require('./models/Chart');

mongoose.connect('mongodb://localhost:27017/mydatabase', {
    useNewUrlParser: true,
    useUnifiedTopology: true
});

const data = {
    '2023-01-01': 1200,
    '2023-02-01': 1150,
    '2023-03-01': 1400,
    '2023-04-01': 1600,
    '2023-05-01': 1700,
    '2023-06-01': 1800,
    '2023-07-01': 2000,
    '2023-08-01': 2100,
    '2023-09-01': 2000,
    '2023-10-01': 1900,
    '2023-11-01': 1700,
    '2023-12-01': 1600,
    '2024-01-01': 1800,
    '2024-02-01': 1750,
    '2024-03-01': 1900,
    '2024-04-01': 2000,
    '2024-05-01': 2100,
    '2024-06-01': 2200,
    '2024-07-01': 2400,
    '2024-08-01': 2500,
    '2024-09-01': 2300,
    '2024-10-01': 2200,
    '2024-11-01': 2000,
    '2024-12-01': 1900
};

const seedData = async () => {
    for (const [category, value] of Object.entries(data)) {
        await Data.updateOne(
            { category },
            { value },
            { upsert: true }
        );
    }
    console.log('Data seeded successfully');
    mongoose.connection.close();
};

seedData();

