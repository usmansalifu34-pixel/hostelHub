const express = require('express')
const app = express()
require('dotenv').config()
const counterModel = require('./models/counterModel')

const {verifySub,confirmPaymentWebhook} = require('./controllers/paymentController')
app.get('/market/v1/sub/verify',verifySub)
app.post('/market/v1/sub/webhook', express.raw({ type: 'application/json' }),confirmPaymentWebhook)

app.use(express.json())
app.use(express.urlencoded({extended:true}))
const connectDB = require('./config/connectDB')
const authRouter = require('./routes/authRoutes')
const prodRouter = require('./routes/productsRoutes')

const vendorRouter = require('./routes/vendorRoute')
const adminRouter = require('./routes/adminRouter')
const paymentRouter = require('./routes/paymentRouter')




const cors = require('cors')
const morgan = require('morgan')
const helmet = require('helmet')
const rateLimit = require('express-rate-limit')


const authMid = require('./middleware/authMid')
const errorHandler = require('./middleware/errorHandlerMid')
const notFound = require('./middleware/notFoundMid')

app.use(cors())
app.set('trust proxy', 1)
app.use(rateLimit({
    windowMs: 15*60*1000,
    limit:1000
}))


app.use(morgan('dev'))
app.use(helmet())
app.post('/market/v1/visits',
    async (req,res)=>{
        const dateKey = new Date().toLocaleDateString('en-CA', { timeZone: 'Africa/Lagos' })
        await counterModel.findOneAndUpdate({date:dateKey},{$inc:{count:1}},{returnDocument:"after",runValidators:true,upsert:true})
        return res.status(201).json({success:true,message:"Count incremented"})
    }
)
app.use('/market/v1/auth',authRouter)
app.use('/market/v1/products',prodRouter)
app.use('/market/v1/vendor',vendorRouter)  
app.use('/market/v1/admin',authMid,adminRouter)
//app.use('/market/v1/sub',authMid,paymentRouter)



app.use(errorHandler)
app.use(notFound)

const port = process.env.PORT || 3000






const start = async()=>{
    try {
        await connectDB(process.env.mongo_uri)
        console.log(`Database connected successfully`)
        app.listen(port,()=>{console.log(`Server is listening on port ${port}`)})
       
    } catch (error) {
        console.error(`Unable to connect to database`)
    }
    
}



module.exports = {app,start}