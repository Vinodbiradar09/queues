import express from "express";
import {Redis} from "ioredis";
const redis = new Redis();


const app = express();

app.use(express.json());
app.use(express.urlencoded({extended : true}));

redis.on("error" , (err)=>{
    console.log("redis error" , err);
});

app.post("/submit" , async(req , res)=>{
    try {
        const {problemId , code , language} = req.body;
        const queue = await redis.lpush("submissions" , JSON.stringify({problemId , code , language}));
        console.log("queue" , queue);
       res.status(200).json({
        message : "problem has been sent to the queue",
        success : true
       })
    } catch (error) {
        console.log("redis error" , error);
        res.status(500).json({
            message : "problem has not been sent to the queue",
            success : false
        })
    }
})

async function  startServer() {
    try {
        // await redis.connect();
        console.log("redis is connected");
        app.listen(3000 , ()=>{
            console.log("server is running at port 3000");
        })
    } catch (error) {
        console.log("error in connecting the server" , error);
    }
};

startServer();