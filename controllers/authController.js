const model = require('../models/userModel')
const {StatusCodes} = require('http-status-codes')
const {badRequest,notFound,authError} = require('../errors')


const register = async (req,res,next)=>{
     const { name, email, password, role, businessName, businessDescription,roomNum,isOpen,whatsapp } = req.body
    
    if(!name||!email||!password)throw new badRequest('Please enter all required details')
    
   if(role == "vendor" && (!roomNum || !businessName)) throw new badRequest("Vendors should input room number and business name")

const data = {
  name,
  email,
  password,
  businessName,
  businessDescription,
  role: role === "vendor" ? "vendor" : "customer",
  status: "unverified",
  roomNum,
  whatsapp
}

const user = await model.create(data)
    req.user = {
        UserId : user._id
    }
        next()
    }


const login = async(req,res)=>{
    const {email,password} = req.body
    if(!email || !password)throw new badRequest('Please enter login details')
    const user = await model.findOne({email})
    if(!user)throw new badRequest('User doesn\'t exist in database')
    const isMatch = await user.comparePassword(password)
    if(!isMatch) throw new badRequest('Wrong password')
    const token = user.createJWT()
    res.status(StatusCodes.OK).json({success:true,user:{name:user.name,email,role:user.role,userID:user._id},token,message:`Login successful`})
}
module.exports = {register,login}