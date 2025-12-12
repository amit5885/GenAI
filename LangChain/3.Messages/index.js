import "dotenv/config";
import { ChatGroq } from "@langchain/groq";
import {
  SystemMessage,
  HumanMessage,
  AIMessage,
} from "@langchain/core/messages";

const model = new ChatGroq({
  model: "llama-3.1-8b-instant",
  temperature: 0.5,
  maxTokens: 120,
  apiKey: process.env.GROQ_API_KEY,
});

const messages = [
  new SystemMessage(
    "You are a helpful assistant that translates English to Nepali.",
  ),
  new HumanMessage("I love programming."),
];

const response = await model.invoke(messages);

messages.push(new AIMessage(response.content));

console.log(messages);
