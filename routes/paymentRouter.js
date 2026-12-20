const express = require('express')
const router = express.Router()

const {initSub,cancelSub,enableSub} = require('../controllers/paymentController')

router.post('/init',initSub)
router.post('/cancel',cancelSub)
router.post('/enable',enableSub)



module.exports = router