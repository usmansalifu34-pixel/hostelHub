const express = require('express')
const router = express.Router()

const {param} = require('express-validator')
const addValidators = require('../middleware/addValidators')
const checkValidity = require('../middleware/checkValidation')
const {checkProfile,listVendorsPublic,updateProfile,getVendor} = require('../controllers/vendorController')
const authMid = require('../middleware/authMid')

router.route('/profile').get(authMid,checkProfile).patch(authMid,updateProfile)
router.route('/vendors').get(listVendorsPublic)
router.route('/vendors/rooms').get(authMid, listVendorsPublic)
router.route('/vendors/:VendorId').get(getVendor)
module.exports = router

