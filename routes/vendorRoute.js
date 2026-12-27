const express = require('express')
const router = express.Router()

const {param} = require('express-validator')
const addValidators = require('../middleware/addValidators')
const checkValidity = require('../middleware/checkValidation')
const {checkProfile,listVendorsPublic} = require('../controllers/vendorController')
const authMid = require('../middleware/authMid')

router.route('/profile').get(authMid,checkProfile)
router.route('/vendors').get(listVendorsPublic)
module.exports = router

