const axios = require('axios')

const paystack = axios.create({
    baseURL: "https://api.paystack.co",
    headers:{
        Authorization: `Bearer ${process.env.PAYSTACK_TESTKEY}`,
        "Content-Type": "application/json"
    }
})
module.exports = paystack