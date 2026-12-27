const {badRequest,authError,customError} = require('../errors')
const {StatusCodes} = require('http-status-codes')
const userModel = require('../models/userModel')
const subModel = require('../models/subModel')
const axios = require('axios')
const crypto = require('crypto')
const paystack = require('../config/paystack')

const initSub = async(req,res)=>{
    const {UserId,email,status} = req.user
    if(status!=="verified") throw new customError("User account is not verified",StatusCodes.FORBIDDEN)
   
    let user=  await userModel.findOne({_id:UserId})
    let {subStatus} = user
     if(user.paidUntil>Date.now() && subStatus ==="non-renewing") return res.status(StatusCodes.OK).json({success:true,link:"/market/v1/sub/enable",message:"User has an active subscription"})
        else if(subStatus==="active") throw new badRequest("User already has an active subscription")
        let sub = await subModel.findOne({UserId})
    if(sub) {

        const {reference} =sub

        const response = await paystack.get(`/transaction/verify/${reference}`)

    if(response.data.data.status!=="success"){
        
         const response = await paystack.post('/transaction/initialize',{email,amount:100000,plan: process.env.plancode,callback_url: process.env.PAYSTACK_CALLBACK_URL})
    if(response.data.status!==true) throw new customError("Payment service unavailabe, try again",StatusCodes.BAD_GATEWAY)
        const {authorization_url,reference} = response.data.data
    sub = await subModel.findOneAndUpdate({UserId},{UserId,email,reference,paymentUrl:authorization_url},{returnDocument:"after",runValidators:true,upsert:true})

    
    return res.status(StatusCodes.OK).json({success:true,paymentURL:authorization_url, message:"Your payment link"})

    }
    let {paid_at} = response.data.data
       const {authorization_code} = response.data.data.authorization
            paid_at = new Date(paid_at).getTime()
    await userModel.findOneAndUpdate({_id:UserId},{subStatus:"active",paidUntil: paid_at +2.628e+9 ,authCode:authorization_code},{returnDocument:"after",runValidators:true})
      await subModel.findOneAndDelete({UserId})
        return res.status(StatusCodes.OK).json({success:true, message:"Payment was successful"})
    }

    const response = await paystack.post('/transaction/initialize',{email,amount:100000,plan: process.env.plancode,callback_url: process.env.PAYSTACK_CALLBACK_URL})
    if(response.data.status!==true) throw new customError("Payment service unavailabe, try again",StatusCodes.BAD_GATEWAY)

    const {authorization_url,reference} = response.data.data
    sub = await subModel.create({UserId,email,reference,paymentUrl:authorization_url})

    
    return res.status(StatusCodes.OK).json({success:true,paymentURL:authorization_url, message:"Your payment link"})
}

const verifySub = async (req,res) =>{
    const {reference} = req.query
    const sub = await subModel.findOne({reference})
    
    if(!sub) throw new badRequest("Invalid transacation reference")
        const {UserId} = sub
        const response = await paystack.get(`/transaction/verify/${reference}`)
    if(response.data.data.status!=="success") throw new badRequest('User hasn\'t made a payment')
        const {authorization_code} = response.data.data.authorization
        let user  = await userModel.findOneAndUpdate({_id:UserId},{authCode:authorization_code,paidUntil:Date.now()+ 2.628e+9,subStatus:"active"},{returnDocument:"after",runValidators:true})
    await subModel.findOneAndDelete({UserId})
  
    return res.status(StatusCodes.OK).json({success:true, user:{
        email:user.email,role:user.role,status:user.status,paidUntil:user.paidUntil
    },message:"Payment successfully verified"})
}

const confirmPaymentWebhook = async (req,res)=>{

    const paystackHash = req.headers['x-paystack-signature']
    const hash = crypto.createHmac('sha512',process.env.PAYSTACK_TESTKEY).update(req.body).digest('hex')
   
    if(hash!==paystackHash) throw new authError('Invalid key')
        req.body = JSON.parse(req.body)
    const {event} = req.body
   
    let user
    if(event==='subscription.create'){
         const {email} = req.body.data.customer
        const {subscription_code,email_token,next_payment_date} = req.body.data
        
         user = await userModel.findOneAndUpdate({email},{subCode:subscription_code,emailToken:email_token,paidUntil:next_payment_date,subStatus:"active"},{returnDocument:'after',runValidators:true})
         return res.sendStatus(200)
    }
    
    if(event==='subscription.disable'){
        const{subscription_code} = req.body.data
        //const tempData = await subModel.findOneAndDelete({})
        await userModel.findOneAndUpdate({subCode:subscription_code},{subStatus:"cancelled",$unset:{subCode:"",emailToken:""}},{returnDocument:"after",runValidators:true})
        return res.sendStatus(200)
    }
    
   
    if(event=== "charge.success"){
         const {email} = req.body.data.customer
         const {authorization_code}  = req.body.data.authorization

        if(!req.body.data.plan) return res.status(StatusCodes.OK).json({message:"Tears in the rain"})
        if(req.body.data.plan.plan_code !== process.env.plancode) return res.status(StatusCodes.OK).json({message:"Tears in the rain"})
   

   
  
       user = await userModel.findOneAndUpdate({email},{authCode:authorization_code,paidUntil:Date.now()+ 2.628e+9},{returnDocument:"after",runValidators:true})
      
        return res.status(StatusCodes.OK).json({message:"Tears in the rain"})
    }
    else{
        return res.status(StatusCodes.OK).json({message:"Tears in the rain"})
    }
    
}

const cancelSub = async (req,res)=>{
    const {UserId} = req.user
    let user = await userModel.findOne({_id:UserId})
    if(!user) throw new badRequest("User doesn't exist")
        
            const {subCode, emailToken,subStatus} = user
            if(!subCode || !emailToken) throw new badRequest("User doesn't have an active subscription plan")
                if(subStatus!=="active") throw new badRequest("User's subscription is not active")
        try {

        const response = await paystack.post('/subscription/disable',{  "code": subCode, "token": emailToken})
  
    if(response.data.status!==true) throw new customError("An error occured, try again",StatusCodes.BAD_GATEWAY)
        const message = response.data.message
        user = await userModel.findOneAndUpdate({_id:UserId}, {subStatus:"non-renewing"} ,{returnDocument:"after",runValidators:true})
    
    return res.status(StatusCodes.OK).json({
        success:true,
        user:{
            email:user.email,role:user.role,status:user.status,paidUntil:user.paidUntil
        },
        message
    })
            } catch (error) {
            if(axios.isAxiosError(error)){ 
                    if(!error.response) throw new customError("Network timeout, try again",StatusCodes.GATEWAY_TIMEOUT)
               
                         else if(error.response.data.message) throw new customError(error.response.data.message,error.response.status)
                       else {throw new customError("Something went wrong on our end",StatusCodes.BAD_GATEWAY)}
                    
                     }
                    else {throw error}
              
        }
    
}

const enableSub = async (req,res)=>{
    const {UserId,role} = req.user
    if(role!=="vendor") throw new authError("User is not authorized to access this route")
    let user = await userModel.findOne({_id:UserId})
    if(!user)throw new badRequest("User doesn't exist")
     const{email,authCode,subStatus,paidUntil} = user
      if(!authCode)throw new badRequest("User has never initiliazed subscription")
        if(subStatus!=="non-renewing") throw new badRequest("User has an active subscription or should initialize subscription")
          if(paidUntil<Date.now()) throw new badRequest("Please re-initialize subscription")
            try {
                 const response = await paystack.post("/subscription",{customer:email, plan:process.env.plancode,authorization:authCode,start_date:paidUntil})
    if(response.data.status!==true) throw new customError("Something went wrong on our end",StatusCodes.BAD_GATEWAY)
        user = await userModel.findOneAndUpdate({_id:UserId},{subStatus:"active"},{returnDocument:"after",runValidators:true})
    if(!user) throw new badRequest("User doesn't exist in database")
        
         return res.status(StatusCodes.OK).json({success:true, user:{
        email:user.email,role:user.role,status:user.status,paidUntil:user.paidUntil
    },message:"Subscription enabled successfully"})
            } catch (error) {
                if(axios.isAxiosError(error)){ 
                    if(!error.response) throw new customError("Network timeout, try again",StatusCodes.GATEWAY_TIMEOUT)
               
                         else if(error.response.data.message) throw new customError(error.response.data.message,error.response.status)
                       else {throw new customError("Something went wrong on our end",StatusCodes.BAD_GATEWAY)}
                    
                     }
                    else {throw error}
              
            }
   
    
}

module.exports = {
    initSub,
    verifySub,
    confirmPaymentWebhook,
    cancelSub,
    enableSub
}


