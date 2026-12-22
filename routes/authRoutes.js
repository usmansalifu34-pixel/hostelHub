const express = require('express')
const router = express.Router()
const validate = require('../middleware/checkValidation')
const {body} = require('express-validator')
const {register,login} = require('../controllers/authController')
const {requestEmailVerificationCode,resetPassword,requestPasswordChangeCode,verifyEmail} = require('../controllers/vendorController')

router.get('/email/code',requestEmailVerificationCode)
router.post('/email/verify',verifyEmail)
router.post('/password/reset',requestPasswordChangeCode)
router.post('/password/change',resetPassword)
router.post('/register',[body('name').notEmpty(),body('email').notEmpty(),body('password').notEmpty().isLength({min:6}),body('role').optional().notEmpty().isIn(['customer', 'vendor'])],validate,register,requestEmailVerificationCode)
router.post('/login',[body('email').notEmpty(),body('password').notEmpty()],validate,login)
module.exports = router