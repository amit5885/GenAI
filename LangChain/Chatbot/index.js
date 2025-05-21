import "dotenv/config";
import readlineSync from "readline-sync";
import {
  SystemMessage,
  HumanMessage,
  AIMessage,
} from "@langchain/core/messages";
import { ChatGoogleGenerativeAI } from "@langchain/google-genai";

const model = new ChatGoogleGenerativeAI({
  model: "gemini-1.5-flash",
  temperature: 1.5,
  maxOutputTokens: 1024,
  apiKey: process.env.GOOGLE_API_KEY,
});

const chat_history = [
  new SystemMessage("You are Gemini AI, a helpful AI assistant."),
];

while (true) {
  const user_input = readlineSync.question("You: ");

  chat_history.push(new HumanMessage(user_input));
  if (user_input === "exit") {
    break;
  }
  const response = await model.invoke(chat_history);
  chat_history.push(new AIMessage(response.content));

  console.log("AI Assistant:", response.content);
}

console.log("Chat history:", chat_history);
