const {badRequest,authError,customError} = require('../errors')
const {StatusCodes} = require('http-status-codes')
const userModel = require('../models/userModel')
const subModel = require('../models/subModel')
const axios = require('axios')
const crypto = require('crypto')
const paystack = require('../config/paystack')

const initSub = async(req,res)=>{
    const {UserId,email} = req.user
    let user=  await userModel.findOne({_id:UserId})
    if(user.paidUntil>Date.now()) throw new badRequest('User has already made payment')
        let sub = await subModel.findOne({UserId})
    if(sub) return res.status(StatusCodes.OK).json({success:true, paymentURL:sub.paymentUrl,message:"Complete payment here"})

    const response = await paystack.post('/transaction/initialize',{email,amount:100000,plan: process.env.plancode,callback_url: process.env.PAYSTACK_CALLBACK_URL})
    if(response.data.status!==true) throw new customError("Payment service unavailabe, try again",StatusCodes.BAD_GATEWAY)

    const {authorization_url,reference} = response.data.data
    sub = await subModel.create({UserId,reference,paymentUrl:authorization_url})

    
    return res.status(StatusCodes.OK).json({success:true,paymentURL:authorization_url, message:"Complete payment here"})
}

const verifySub = async (req,res) =>{
    const {reference} = req.query
    const sub = await subModel.findOne({reference})
    
    if(!sub) throw new badRequest("Invalid transacation reference")
        const {UserId} = sub
        const response = await paystack.get(`/transaction/verify/${reference}`)
    if(response.data.data.status!=="success") throw new badRequest('User hasn\'t made a payment')

        let user  = await userModel.findOneAndUpdate({_id:UserId},{paidUntil:Date.now()+ 2.628e+9},{returnDocument:"after",runValidators:true})
    await subModel.findOneAndDelete({UserId})
    return res.status(StatusCodes.OK).json({success:true, user:{
        email:user.email,role:user.role,status:user.status,paidUntil:user.paidUntil
    },message:"Payment successfully verified"})
}

module.exports = {
    initSub,
    verifySub
}


