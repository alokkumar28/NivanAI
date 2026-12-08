import express from "express";
import dotenv from "dotenv";
import connectDb from "./config/db.js";
import router from "./routes/agent.routes.js";

dotenv.config();
const port = process.env.PORT || 8001;

const app = express();
app.use(express.json());
app.use("/", router);

app.use((err, req, res, next) => {
  console.log(err);
  if(err.status){
    return res.status(err.status).json(err.data)
  }
  return res.status(500).json({message:`Agent error: ${err}`})
});

app.get("/", (req, res) => {
  res.json({ message: "Agent Service is running" });
});

app.listen(port, () => {
  console.log(`Agent Service Started at port ${port}`);
  connectDb();
});
