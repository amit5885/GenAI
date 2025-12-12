import { config } from "dotenv";
import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { PromptTemplate } from "@langchain/core/prompts";
import { JsonOutputParser } from "@langchain/core/output_parsers";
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
const parser = new JsonOutputParser();

// Define the prompt template
const template = new PromptTemplate({
  template: `Give me the name, age, and city of a fictional person. Respond ONLY with a valid JSON object matching this schema:

{{
  "name": "string",
  "age": "number",
  "city": "string"
}}

Do NOT include any other text or explanation.`,
  inputVariables: [],
});

// Build the chain
const chain = RunnableSequence.from([template, model, parser]);

// Invoke the chain with a topic
async function main() {
  try {
    const result = await chain.invoke({});
    console.log(result);
  } catch (error) {
    console.error("Error:", error);
  }
}

main();
