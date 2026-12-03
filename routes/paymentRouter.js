const express = require('express')
const router = express.Router()

const {initSub} = require('../controllers/paymentController')

router.post('/init',initSub)


module.exports = router