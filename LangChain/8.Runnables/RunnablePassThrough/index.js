import { config } from "dotenv";
import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { PromptTemplate } from "@langchain/core/prompts";
import { StringOutputParser } from "@langchain/core/output_parsers";
import {
  RunnableSequence,
  RunnableMap,
  RunnablePassthrough,
} from "@langchain/core/runnables";

config();

const model = new ChatGoogleGenerativeAI({
  model: "gemini-1.5-flash",
  temperature: 0.7,
  maxOutputTokens: 1024,
  apiKey: process.env.GOOGLE_API_KEY,
});

const parser = new StringOutputParser();

const prompt1 = new PromptTemplate({
  template: "Write a Poem on {topic}.",
  inputVariables: ["topic"],
});

const prompt2 = new PromptTemplate({
  template: "Explain the following Poem.\n{poem}",
  inputVariables: ["poem"],
});

const poem_gen_chain = RunnableSequence.from([prompt1, model, parser]);

const parallel_chain = RunnableMap.from({
  poem: new RunnablePassthrough(),
  explanation: RunnableSequence.from([
    RunnableMap.from({
      poem: new RunnablePassthrough(),
    }),
    prompt2,
    model,
    parser,
  ]),
});

const finalChain = RunnableSequence.from([poem_gen_chain, parallel_chain]);

const run = async () => {
  try {
    const result = await finalChain.invoke({ topic: "Winter Forest" });
    console.log(result);
  } catch (err) {
    console.error("❌ Error:", err);
  }
};

run();
