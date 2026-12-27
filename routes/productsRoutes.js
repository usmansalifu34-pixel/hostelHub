const authMid = require('../middleware/authMid')
const express = require('express')
const router = express.Router()
const addValidator = require('../middleware/addValidators')
const checkValidators = require('../middleware/checkValidation')
const isSubscribed = require('../middleware/isSubscribed')
const upload = require('../middleware/uploadImage')
const authMid = require('../middleware/authMid')
const {createProduct,getProducts,deleteProduct,getProduct,updateProduct} = require('../controllers/productsController')
router.route('/').get(getProducts).post(upload.single('image'),addValidator[1],checkValidators,authMid,isSubscribed,createProduct)
router.route('/:productId').get(addValidator[0],checkValidators,getProduct).patch(upload.single('image'),addValidator[0],addValidator[2],checkValidators,authMid,isSubscribed,updateProduct).delete(addValidator[0],checkValidators,authMid,isSubscribed,deleteProduct)

module.exports = router