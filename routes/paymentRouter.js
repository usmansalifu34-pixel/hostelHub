const express = require('express')
const router = express.Router()

const {initSub,cancelSub} = require('../controllers/paymentController')

router.post('/init',initSub)
router.post('/cancel',cancelSub)



module.exports = router