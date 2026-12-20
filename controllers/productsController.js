const {badRequest,authError,notFound,customError} = require('../errors')
const {S3Client,PutObjectCommand,DeleteObjectCommand} = require('@aws-sdk/client-s3')
const {StatusCodes} = require('http-status-codes')
const model = require('../models/productModel')
const userModel = require('../models/userModel')
const region = process.env.bucketRegion
const bucketName = process.env.bucketName
const client = new S3Client({
    region:region,
    credentials:{
        secretAccessKey:process.env.AWS_SECRET_ACCESS_KEY,
        accessKeyId: process.env.AWS_ACCESS_KEY_ID
    }
})
const EDITABLE = ['name', 'price', 'description', 'inStock']

const pickEditable = (body) => {
    const updates = {}
    for (const field of EDITABLE) {
        if (body[field] !== undefined) updates[field] = body[field]
    }
    return updates
}

const createProduct = async(req,res)=>{
    const {role,UserId,status} = req.user
     if(role!=="vendor"|| status!=="verified") throw new customError('You are not authorized or verified to access this route',StatusCodes.FORBIDDEN)
   
    let user = await userModel.findOne({_id:UserId})
    if(!user) throw new notFound("User doesn't exist")
    let{paidUntil} = user
    if(!paidUntil || paidUntil< Date.now()) throw new customError("User's subscription has expired and is not allowed to make products",StatusCodes.FORBIDDEN)
    //const {quantity} = req.body
if(!req.file) throw new badRequest("Please upload an image of your product")
    const key = `${req.file.originalname}-${Date.now()}`
    const command = new PutObjectCommand({
        Body: req.file.buffer,
        Bucket: bucketName,
        Key: key,
        ContentType:req.file.mimetype
    })
    const result = await client.send(command)
    //console.log(result)

    const imageUrl = `https://${bucketName}.s3.${region}.amazonaws.com/${key}`
    const product = await model.create({...pickEditable(req.body),image:imageUrl,vendor:UserId})
    res.status(StatusCodes.CREATED).json({success:true,product,message:`Product was successfully created`})
}
const getProducts = async (req,res)=>{
    let {price,sort,filter,name,page,amount,vendorId} = req.query
    const users = await userModel.find({paidUntil: {$gte: new Date()}})
    const ids = users.map((user)=>user._id)
    const queryObject = {}
    queryObject.vendor = {$in: ids}

    if(name){
        queryObject.name = {$regex: name,$options: "i"}
    }
 
    if(vendorId){
        queryObject.vendor.$eq = vendorId
    }
    let products = model.find(queryObject)
    if(filter){
        filter = filter.split(',').map((item)=>item.trim()).join(' ')
        products = products.select(filter)
    }
    if(sort){
        sort = sort.split(',').map((item)=>item.trim()).join(' ')
        products = products.sort(sort)
    }
    if(!page) page = 1
    if(!amount) amount = 5
    const count = (page - 1)* amount
    const result = await products.skip(count).limit(amount)
    res.status(StatusCodes.OK).json({success:true,products:result,message:`Products fetched successfully`,nbHits:result.length})
}
const deleteProduct = async (req,res)=>{
    const {role,UserId} = req.user
    const {productId} = req.params
     if(role!=="vendor") throw new customError('You are not authorized to access this route',StatusCodes.FORBIDDEN)
       const product = await model.findOneAndDelete({_id:productId,vendor:UserId})
    if(!product) throw new notFound("Product doesn't exist in database")
        const {image} = product
    //console.log(image, product)
    const key = image.slice((image.lastIndexOf('/')+1))

    const command = new DeleteObjectCommand({
        Bucket: bucketName,
        Key: key
    })
    const response = await client.send(command)
        res.status(StatusCodes.OK).json({success:true,product,message:`Product deleted successfully`})
}
const getProduct = async(req,res)=>{
    const {productId} = req.params
    
    const product = await model.findOne({_id:productId}).populate('vendor', 'paidUntil businessName')
    if(!product) throw new notFound("Product doesn't exist")
        if(product.vendor===null) throw new notFound('Product doesn\'t exist')
        if(product.vendor.paidUntil< Date.now()) throw new notFound('Product doesn\'t exist')

    res.status(StatusCodes.OK).json({success:true,product,message:`Product fetched successfully`})
}

const updateProduct = async (req,res)=>{
    const {role,UserId} = req.user
    const {productId} = req.params
     if(role!=="vendor") throw new customError('You are not authorized to access this route',StatusCodes.FORBIDDEN)
        let product
    if(req.file) {
    const {buffer} = req.file

    const prod = await model.findOne({_id:productId, vendor:UserId})
    if(!prod) throw new notFound("Product doesn't exist in database")

    // remember the old image's key before anything changes
    const oldKey = prod.image.slice(prod.image.lastIndexOf('/') + 1)

    // 1. upload the new image
    const newKey = `${req.file.originalname}-${Date.now()}`
    await client.send(new PutObjectCommand({
        Body: buffer,
        Bucket: bucketName,
        Key: newKey,
        ContentType: req.file.mimetype
    }))

    // 2. point the product at the new image
    const newImage = `https://${bucketName}.s3.${region}.amazonaws.com/${newKey}`
    product = await model.findOneAndUpdate(
        {vendor:UserId, _id:productId},
        {...pickEditable(req.body), image:newImage},
        {returnDocument:"after", runValidators:true}
    )

    // 3. only now delete the old image
    await client.send(new DeleteObjectCommand({
        Bucket: bucketName,
        Key: oldKey
    }))
}
    
    else{
        product = await model.findOneAndUpdate({vendor:UserId,_id:productId},pickEditable(req.body),{runValidators:true,returnDocument:"after"})
    }
    if(!product) throw new notFound("Product doesn't exist in database")
        res.status(StatusCodes.OK).json({success:true,product,message:`Product updated successfully`})
    }







module.exports = {createProduct,getProducts,
                deleteProduct,getProduct,
                updateProduct}