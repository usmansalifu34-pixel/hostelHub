const mongoose = require('mongoose')

const subSchema  = new mongoose.Schema({
    userId: {type: mongoose.Schema.Types.ObjectId, required: true},
    paymentUrl: {type:String, required:true}
})

model.exports = mongoose.model('subscription_data',subSchema)