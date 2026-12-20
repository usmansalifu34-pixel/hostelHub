const express = require('express')
const router = express.Router()
const isAdmin = require('../middleware/isAdmin')
const {param} = require('express-validator')
const addValidators = require('../middleware/addValidators')
const checkValidity = require('../middleware/checkValidation')

// const {getVendor} = require('../controllers/vendorController')


// router.get('/vendors/:vendorId',[param('vendorId').notEmpty()],checkValidity,isAdmin,getVendor)


module.exports = router
