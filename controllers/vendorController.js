const {authError, badRequest} = require('../errors')
const {StatusCodes} = require('http-status-codes')
const userModel = require('../models/userModel')

const mailModel = require('../models/emailModel')
const passcodeModel =  require('../models/passCode')
const crypto = require('crypto')
const sendMail = require('../middleware/sendEmail')
const {hashCode,compareCode} = require('../middleware/hash')
const { query } = require('express-validator')

const updateProfile = async (req,res)=>{
    const {businessName,businessDescription} = req.body
    const {UserId,role} = req.user
    let queryObj = {}
    
    if(role!=="vendor") throw new authError("You aren't authorised to access this route")
       

        const user = await userModel.findOneAndUpdate({_id:UserId},
    {businessName,businessDescription},
    {returnDocument:"after",runValidators:true}).select("-password -__v")

    res.status(StatusCodes.OK).json({success:true,user,message:"Vendor profile updated successfully"})
}

const requestEmailVerificationCode = async(req,res)=>{
    const {UserId} = req.user
    const student = await userModel.findOne({_id:UserId}).select("-password")
    if(!student) throw new badRequest("User doesn't exist")
        console.log(student)
    const {email} = student
           let code = crypto.randomInt(100000,1000000).toString()
    let hashedCode = await hashCode(code)
   await mailModel.findOneAndUpdate({userid:UserId},{email:student.email,userid:UserId,code:hashedCode,expiresAt: Date.now() + 600000,attempts:0},{returnDocument:"after",upsert:true})
   await sendMail(email,code)

   return res.status(StatusCodes.OK).json({success:true,user:student,message:"Check email for verification code"})
}

const requestPasswordChangeCode = async(req,res)=>{
    const {email} = req.body
    const student = await userModel.findOne({email}).select("-password")
    if(!student) return res.status(StatusCodes.OK).json({success:true,message:"Check email for verification code"})
        console.log(student)
    const {_id:userId,role} = student
               let code = crypto.randomInt(100000,1000000).toString()
    let hashedCode = await hashCode(code)
   await passcodeModel.findOneAndUpdate({email:student.email,userid: userId},{email:student.email,userid:userId,code:hashedCode,expiresAt: Date.now() + 600000,attempts:0},{returnDocument:"after",upsert:true})
   await sendMail(email,code)

   return res.status(StatusCodes.OK).json({success:true,message:"Check email for verification code"})
}

const verifyEmail = async (req,res)=>{
    
    const {code,email} = req.body
    const mail = await mailModel.findOne({email})
    if(!mail) throw new badRequest("User didn't request email verification")
        if(Date.now()>=mail.expiresAt){
             await mailModel.findOneAndDelete({email})
             throw new badRequest('Time limit exceeded, request another verification code')
        }
        let temp = await mailModel.findOneAndUpdate({email,attempts: {$lt:5}},{$inc:{attempts:1}},{returnDocument:"after"})
        if(!temp){ 
            await mailModel.findOneAndDelete({email})
            throw new badRequest('Attempt limit exceeded, request another verification code')
        }
        let compareRes = await compareCode(code,mail.code)
    if(!compareRes){
         throw new badRequest('Invalid verification code')
    }
        await mailModel.findOneAndDelete({email})
        let user = await userModel.findOneAndUpdate({email},{status:"verified"},{returnDocument:'after',runValidators:true}).select("-password")
     const token = user.createJWT()
         res.status(StatusCodes.OK).json({success:true,user:{name:user.name,email,role:user.role,userID:user._id},token,message:`Registration successful`})
     }


const resetPassword = async (req,res)=>{
    const {email,UserPassword,code} = req.body
    
    const mail = await passcodeModel.findOne({email})
     console.log(mail)
    if(!mail) throw new badRequest("Reset code has expired, request another one")
        const{userid} = mail
        if(Date.now()>=mail.expiresAt){
             await passcodeModel.findOneAndDelete({email})
             throw new badRequest('Time limit exceeded, request another verification code')
        }
        let temp = await passcodeModel.findOneAndUpdate({email,attempts: {$lt:5}},{$inc:{attempts:1}},{returnDocument:"after"})
        if(!temp){ 
            await passcodeModel.findOneAndDelete({email})
            throw new badRequest('Attempt limit exceeded, request another verification code')
        }
        let compareRes = await compareCode(code,mail.code)
    if(!compareRes){
         throw new badRequest('Invalid verification code')
    }
        await passcodeModel.findOneAndDelete({email})
        let user = await userModel.findById(userid)
        user.password  = UserPassword
        await user.save()
        const token = user.createJWT()
    res.status(StatusCodes.OK).json({success:true,user:{name:user.name,email,role:user.role,userID:user._id},token,message:`Password changed successfully`})

    
}

const listVendors = async (req,res)=>{
    let {status,page,limit,fields} = req.query
    if(fields){
        fields = fields.split(",").map((field)=>field.trim()).join(" ")
        field += " -password -__v"
    }
    else{
        fields = '-password -__v'
    }
    if(!page) page = 1
    if(!limit) limit = 5
    let amount = (page-1) * limit
    const vendors = await userModel.find({status:status || 'pending',role:"vendor",isStudent:true}).limit(limit).skip(amount).select(fields)

    res.status(StatusCodes.OK).json({success:true, vendors,message: "Vendors fetched successfully",noHits:vendors.length})
}
const getVendor = async (req,res)=>{
    const {vendorId} = req.params
    const vendor = await userModel.findOne({_id:vendorId}).select('-password -__v')
    if(!vendor) throw new badRequest("Vendor doesn't exist")
    res.status(StatusCodes.OK).json({success:true, vendor, message:"Vendor fetched successfully"})
}
const verifyVendor = async(req,res)=>{
    const {vendorId} = req.params
    const {status} = req.body
    const vendor = await userModel.findOneAndUpdate({_id:vendorId},{status},{returnDocument:"after",runValidators:true}).select("-password -__v")
    if(!vendor) throw new badRequest("Vendor doesn't exist")
    if(status==="rejected")res.status(StatusCodes.OK).json({success:true, vendor,message:"Vendor verification rejected"})
    else{
        res.status(StatusCodes.OK).json({success:true, vendor,message:"Vendor has been successfully verified"})
    }
}
const checkProfile = async (req,res)=>{
    const {UserId} = req.user
    const profile = await userModel.findOne({_id:UserId}).select('-password -__v')
    res.status(StatusCodes.OK).json({success:true, profile,message:"Vendor profile fetched successfully"})
}


const listVendorsPublic = async (req,res)=>{
    const vendors = await userModel.find({role:"vendor", status:"verified",subStatus:"active" || "non-renewing"}).select('-password -__v -authCode -subCode -emailToken -subStatus -paidUntil')
    if(vendors.length === 0) return res.status(StatusCodes.OK).json({success:true,vendors,message:`No vendors yet`})
    return res.status(StatusCodes.OK).json({success:true,vendors,message:`Vendors fetched successfully`})
    
}
module.exports = {updateProfile,listVendors,verifyVendor,getVendor,
    checkProfile,verifyEmail,requestEmailVerificationCode
    ,resetPassword,requestPasswordChangeCode,
    listVendorsPublic
}