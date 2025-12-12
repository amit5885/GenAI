import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { PromptTemplate } from "@langchain/core/prompts";
import { RunnableSequence } from "@langchain/core/runnables";
import "dotenv/config";

const model = new ChatGoogleGenerativeAI({
  model: "gemini-1.5-flash",
  temperature: 0.7,
  maxOutputTokens: 1024,
  apiKey: process.env.GOOGLE_API_KEY,
});

// 2. Define prompt templates
const template1 = new PromptTemplate({
  template: "Write a detailed report on {topic}.",
  inputVariables: ["topic"],
});

const template2 = new PromptTemplate({
  template: "Write a 5 line summary on the following text.\n{text}",
  inputVariables: ["text"],
});

// 3. Define output parser (a simple function to extract content)
const extractContent = async (message) => message.content;

// 4. Create the chain
const chain = RunnableSequence.from([
  template1,
  model,
  extractContent,
  async (text) => await template2.format({ text }),
  model,
  extractContent,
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
