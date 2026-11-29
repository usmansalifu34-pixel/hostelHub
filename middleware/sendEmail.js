const nodemailer = require('nodemailer')
const transporter =  nodemailer.createTransport({
    host: process.env.smtpServer,
    port: process.env.smtpPort,
    auth: {
        user: process.env.smtpLogin,
        pass: process.env.smtpPassword
    },
    secure: false

})
const sendMail  = async (mail,code)=>{
    const mailOptions = {
    from: process.env.smtpSender,
    to: `${mail}`,
    subject: "Student email verification",
    text: `Your verification code is ${code}`
    }
    try{
    const res = await transporter.sendMail(mailOptions)
    const message = nodemailer.getTestMessageUrl(res)
    console.log(message)
    }
    catch(err){
        throw err
    }
}
module.exports = sendMail