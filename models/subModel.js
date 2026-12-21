const mongoose = require('mongoose')

const subSchema  = new mongoose.Schema({
    UserId: {type: mongoose.Schema.Types.ObjectId, required: true,unique:true},
    email:{type:String,required:true,unique:true},
    paymentUrl: {type:String, required:true},
    reference: {type:String, required:true}
})

module.exports = mongoose.model('subscription_data',subSchema)