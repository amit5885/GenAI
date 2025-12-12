import { config } from "dotenv";
import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { ChatMistralAI } from "@langchain/mistralai";
import { PromptTemplate } from "@langchain/core/prompts";
import { StringOutputParser } from "@langchain/core/output_parsers";
import { RunnableMap, RunnableSequence } from "@langchain/core/runnables";

config();

const GeminaiModel = new ChatGoogleGenerativeAI({
  model: "gemini-1.5-flash",
  temperature: 0.7,
  maxOutputTokens: 1024,
  apiKey: process.env.GOOGLE_API_KEY,
});

const MistralModel = new ChatMistralAI({
  model: "mistral-small-latest",
  temperature: 0,
  maxTokens: 1000,
  apiKey: process.env.MISTRAL_API_KEY,
});

const prompt1 = new PromptTemplate({
  template: "Generate a tweet about {topic}.",
  inputVariables: ["topic"],
});

const prompt2 = new PromptTemplate({
  template: "Generate a Linkedin post about {topic}.",
  inputVariables: ["topic"],
});

const parser = new StringOutputParser();

const parallelChain = RunnableMap.from({
  // RunnableParallel is deprecated, recommend RunnableMap
  tweet: RunnableSequence.from([prompt1, GeminaiModel, parser]),
  linkedin: RunnableSequence.from([prompt2, MistralModel, parser]),
});

const run = async () => {
  try {
    const result = await parallelChain.invoke({
      topic: "Small Language Model vs Large Language Model",
    });
    console.log("Tweet: ", result.tweet);
    console.log("Linkedin: ", result.linkedin);
  } catch (err) {
    console.error("❌ Error:", err);
  }
};

run();
