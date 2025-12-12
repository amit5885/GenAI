import { config } from "dotenv";
import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { PromptTemplate } from "@langchain/core/prompts";
import { StringOutputParser } from "@langchain/core/output_parsers";
import { RunnableSequence } from "@langchain/core/runnables";

config();

// Define the model
const model = new ChatGoogleGenerativeAI({
  model: "gemini-1.5-flash",
  temperature: 0.7,
  maxOutputTokens: 1024,
  apiKey: process.env.GOOGLE_API_KEY,
});

// Define the parser
const parser = new StringOutputParser();

// Define the prompt template
const reportPrompt = new PromptTemplate({
  template: "Write a detailed report on {topic}.",
  inputVariables: ["topic"],
});

const summaryPrompt = new PromptTemplate({
  template: "Write a 5 line summary on the following text.\n{text}",
  inputVariables: ["text"],
});

// Build the chain
const chain = RunnableSequence.from([
  reportPrompt,
  model,
  parser,
  async (text) => await summaryPrompt.format({ text }),
  model,
  parser,
]);

// 5. Invoke chain
async function main() {
  try {
    const result = await chain.invoke({ topic: "black hole" });
    console.log("📝 Final Summary:\n", result);
  } catch (err) {
    console.error("❌ Error:", err);
  }
}

main();
