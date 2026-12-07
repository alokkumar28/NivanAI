import express from 'express'
import dotenv from 'dotenv'
import connectDb from './config/db.js';
import router from './routes/billing.routes.js';

dotenv.config();
const port = process.env.PORT || 8004

const app = express();
app.use(express.json());
app.use("/",router)
app.get("/" ,(req , res)=>{
    res.json({message:"Billing Service is running"})
})

console.log("Razorpay Key ID loaded:", !!process.env.RAZORPAY_KEY_ID);
console.log("Razorpay Secret loaded:", !!process.env.RAZORPAY_KEY_SECRET);
console.log("Auth Service URL loaded:", !!process.env.AUTH_SERVICE);

app.listen(port ,()=>{
    console.log(`Billing Service Started at port ${port}`);
    connectDb();
})