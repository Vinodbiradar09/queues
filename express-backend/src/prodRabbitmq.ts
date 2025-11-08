import express from "express";
import amqp , { type Channel } from "amqplib";

const app = express();

app.use(express.json());

let channel : Channel;

async function connectRabbitMQ() {
  try {
    const connection = await amqp.connect("amqp://localhost");
    channel = await connection.createChannel();
    await channel.assertQueue("submissions", { durable: true });
    console.log("connected to rabbitmq and queue asserted");
  } catch (error) {
    console.log("error in connecting the rabbitmq", error);
  }
}

app.post("/rabbitSubmit", async (req, res) => {
  try {
    const { problemId, code, language } = req.body;
    if (!problemId || !code || !language) {
      return res
        .status(400)
        .json({ success: false, message: "Missing fields" });
    }
    const submission = JSON.stringify({problemId , code , language});
    channel.sendToQueue("submissions" , Buffer.from(submission) , {persistent : true});
    console.log("sent submission to queue");
     res.status(200).json({
      success: true,
      message: "Problem has been sent to the queue",
    });
  } catch (error) {
    console.error(" Error submitting problem:", error);
    res.status(500).json({
      success: false,
      message: "Problem not sent to queue",
    });
  }
});


app.listen(3001 , async()=>{
    await connectRabbitMQ();
    console.log("server is running at port 3001");
})