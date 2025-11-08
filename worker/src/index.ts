import {Redis} from "ioredis";
const redis = new Redis();


redis.on("error" , ()=>{
    console.log("error in connecting the redis");
})


async function processSubmission(submission : string) {
   try {
    const { problemId, code, language } = JSON.parse(submission);
    console.log(`Processing submission for problemId ${problemId}...`);
    console.log(`Code: ${code}`);
    console.log(`Language: ${language}`);

    await new Promise((res , rej)=>{
        setTimeout(()=>{
            console.log("Job completed successfully");
            res("the problem has been resolved and you received the tle")
        },2000);
    })
   } catch (error) {
    console.log("error" , error);
   }
}


async function startWorker() {
    try {
        while(true){
            try {
                const result = await redis.brpop("submissions" , 0);
                //@ts-ignore
                const [key, submission] = result;
                await processSubmission(submission);
            } catch (error) {
                console.error("Error processing submission:", error);
            }
        }
    } catch (error) {
            console.error("Failed to connect to Redis", error);
    }
};


startWorker();

