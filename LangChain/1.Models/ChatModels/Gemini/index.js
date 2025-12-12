import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import "dotenv/config";

const model = new ChatGoogleGenerativeAI({
  model: "gemini-1.5-flash",
  temperature: 1.5,
  maxOutputTokens: 1024,
  apiKey: process.env.GOOGLE_API_KEY,
});

// const res = await model.invoke([
//   {
//     role: "user",
//     content:
//       "What would be a good company name for a company that makes colorful socks?",
//   },
// ]);

const res = await model.invoke("Write a 5 line poem on Love");
const message = res.content;

console.log(message);
