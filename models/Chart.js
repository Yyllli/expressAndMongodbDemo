const mongoose = require('mongoose');

const dataSchema = new mongoose.Schema({
    category: String,
    value: Number
});

const Data = mongoose.model('Data', dataSchema);

module.exports = Data;


