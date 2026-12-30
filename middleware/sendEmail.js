const axios = require('axios')
const { StatusCodes } = require('http-status-codes')
const { customError } = require('../errors')

const sendMail = async (mail, code) => {
    try {
        await axios.post('https://api.brevo.com/v3/smtp/email', {
            sender: { name: process.env.hostelName, email: process.env.smtpSender },
            to: [{ email: mail }],
            subject: 'Email verification',
            textContent: `Your verification code is ${code}`
        }, {
            headers: { 'api-key': process.env.brevoApiKey },
            timeout: 10000
        })
    } catch (err) {
        if (axios.isAxiosError(err)) {
            throw new customError('Could not send email, try again', StatusCodes.BAD_GATEWAY)
        }
        throw err
    }
}

module.exports = sendMail