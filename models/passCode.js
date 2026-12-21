const mongoose = require('mongoose')

let passcodeSchema = new mongoose.Schema({
    userid: {type: mongoose.Schema.Types.ObjectId, ref:'User', required:true,unique:true},
    email:{type:String},
    code: {type: String, required:true},
    expiresAt:{type:Date,required:true,expires:0},
    attempts: {type:Number, default:0, required:true}
})

module.exports = mongoose.model('Password Reset Code',passcodeSchema)