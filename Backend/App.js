const express = require('express');
const cors = require('cors')
const dotenv = require('dotenv')
const axios = require('axios');
dotenv.config()
const LLAMA_URL = process.env.LLAMA_URL;

const connectMongoDB = require("./config/db")
const authRoutes = require('./routes/authRoutes');

const app = express();
app.use(express.json());
connectMongoDB();


app.use("/api/user", authRoutes)

app.post("/api", async (req, res, next) => {
    const { prompt, model, stream } = req.body;
    console.log(LLAMA_URL)
    
    try {
        const response = await axios.post(LLAMA_URL, {
                    prompt,
                    model,
                    stream
            });
            
            if(response?.data?.done){
                res.status(200).send(response.data);
            }
        } catch (e) {
            console.error(e);
            res.status(500).json({message: e});
        }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log("Express is running on port 3000"));