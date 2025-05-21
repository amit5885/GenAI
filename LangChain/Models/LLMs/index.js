import { OpenAI } from "@langchain/openai";
import "dotenv/config";

const llm = new OpenAI({
  model: "gpt-3.5-turbo",
  apikey: process.env.OPENAI_API_KEY,
});

const res = await llm.invoke("What is the capital of Nepal?");
console.log(res); // The capital of Nepal is Kathmandu
