import { ChatOpenAI } from "@langchain/openai";
import "dotenv/config";

const model = new ChatOpenAI({
  model: "gpt-3.5-turbo",
  temperature: 1.5,
  maxOutputTokens: 1024,
  apiKey: process.env.OPENAI_API_KEY,
});

const res = await model.invoke("Write a 5 line poem on Love");
const message = res.content;

console.log(message);
