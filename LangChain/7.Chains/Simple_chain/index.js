import { config } from "dotenv";
import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { PromptTemplate } from "@langchain/core/prompts";
import { StringOutputParser } from "@langchain/core/output_parsers";

config();

const model = new ChatGoogleGenerativeAI({
  model: "gemini-1.5-flash",
  temperature: 0.7,
  maxOutputTokens: 1024,
  apiKey: process.env.GOOGLE_API_KEY,
});

const parser = new StringOutputParser();

const prompt = new PromptTemplate({
  template: "Generate 5 major cities of {country}.",
  inputVariables: ["country"],
});

const chain = prompt.pipe(model).pipe(parser);

const run = async () => {
  try {
    const result = await chain.invoke({ country: "France" });
    console.log(result);
  } catch (err) {
    console.error("❌ Error:", err);
  }
};

run();
