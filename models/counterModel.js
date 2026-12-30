const mongoose = require('mongoose')
const countSchema = new mongoose.Schema({
    date:{type:Date, unique:true},
    count: {type:Number}
})

module.exports = mongoose.model('Counts', countSchema)