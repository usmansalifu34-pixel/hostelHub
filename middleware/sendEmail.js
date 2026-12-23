const nodemailer = require('nodemailer')
const transporter =  nodemailer.createTransport({
    host: process.env.smtpServer,
    port: process.env.smtpPort,
    auth: {
        user: process.env.smtpLogin,
        pass: process.env.smtpPassword
    },
    secure: false,
    connectionTimeout: 10000,  
    greetingTimeout: 10000,  
    socketTimeout: 15000     

})
const sendMail  = async (mail,code)=>{
    const mailOptions = {
    from: process.env.smtpSender,
    to: `${mail}`,
    subject: "Email verification",
    text: `Your verification code is ${code}`
    }
    try{
    const res = await transporter.sendMail(mailOptions)
  
    }
    catch(err){
        throw err
    }
}

module.exports = sendMail