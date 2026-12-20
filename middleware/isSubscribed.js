const userModel = require('../models/userModel')
const {badRequest} = require('../errors')
const isSubscribed = async (req,res,next) =>{
    const {UserId} = req.user
    const user = await userModel.findOne({_id:UserId})
    if(!user) throw new badRequest('User doesn\'t exist')
        if(user.paidUntil < Date.now() || user.paidUntil===undefined) throw new badRequest('User isn\'t subscribed')
            else{
        return next()
        }
}
module.exports = isSubscribed