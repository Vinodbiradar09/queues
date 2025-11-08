import amqp from "amqplib";


async function processSubmission(submission : string) {
  const { problemId, code, language } = JSON.parse(submission);
  console.log(`Processing submission for problemId ${problemId}`);
  console.log(`Code: ${code}`);
  console.log(`Language: ${language}`);

  await new Promise((res) => setTimeout(res, 2000));
  console.log(`Job completed for problemId ${problemId}`);
}

async function startWorker() {
    try {
        const connection = await amqp.connect("amqp://localhost");
        const channel = await connection.createChannel();
        await channel.assertQueue("submissions" , {durable : true});
        channel.prefetch(1);
        console.log("Worker is waiting for submissions...");

        channel.consume("submissions" , async(msg)=>{
            if(msg !== null){
                const submission = msg.content.toString();
                try {
                    await processSubmission(submission);
                    channel.ack(msg); // confirmining the acknowledgement
                } catch (error) {
                    console.error("Error processing submission:", error);
                    channel.nack(msg , false , true);
                }
            }
        })
    } catch (error) {
        console.error("Worker failed to connect to RabbitMQ", error);
    }
}

startWorker();