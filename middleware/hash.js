const bcrypt = require('bcryptjs')

const hashCode = async(code)=>{
    const salt = await bcrypt.genSalt(10)
    let hashedCode = await bcrypt.hash(code,salt)
    return hashedCode
}
const compareCode = async(code,hashedCode)=>{
    let res= await bcrypt.compare(code,hashedCode)
    return res
}
module.exports = {
    hashCode,
    
    compareCode
}