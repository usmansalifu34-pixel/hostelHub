const express = require('express')
const router = express.Router()

const {param} = require('express-validator')
const addValidators = require('../middleware/addValidators')
const checkValidity = require('../middleware/checkValidation')
const {checkProfile} = require('../controllers/vendorController')


router.route('/profile').get(checkProfile)
module.exports = router

