import { config } from "dotenv";
import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { PromptTemplate } from "@langchain/core/prompts";
import { StringOutputParser } from "@langchain/core/output_parsers";
import { RunnableSequence } from "@langchain/core/runnables";

config();

const model = new ChatGoogleGenerativeAI({
  model: "gemini-1.5-flash",
  temperature: 0.7,
  maxOutputTokens: 1024,
  apiKey: process.env.GOOGLE_API_KEY,
});

const parser = new StringOutputParser();

const prompt1 = new PromptTemplate({
  template: "Write a Joke on {topic}.",
  inputVariables: ["topic"],
});

const prompt2 = new PromptTemplate({
  template: "Explain the following Joke.\n{joke}",
  inputVariables: ["joke"],
});

const chain = RunnableSequence.from([
  prompt1,
  model,
  parser,
  async (joke) => await prompt2.format({ joke }),
  model,
  parser,
]);

const run = async () => {
  try {
    const result = await chain.invoke({ topic: "Software Developer" });
    console.log(result);
  } catch (err) {
    console.error("❌ Error:", err);
  }
};

run();
