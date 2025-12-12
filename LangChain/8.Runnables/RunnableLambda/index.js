import { config } from "dotenv";
import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { PromptTemplate } from "@langchain/core/prompts";
import { StringOutputParser } from "@langchain/core/output_parsers";
import {
  RunnableSequence,
  RunnableMap,
  RunnablePassthrough,
  RunnableLambda,
} from "@langchain/core/runnables";

config();

function word_count(text) {
  const words = text.split(" ");
  return words.length;
}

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

const joke_gen_chain = RunnableSequence.from([prompt1, model, parser]);

const parallel_chain = RunnableMap.from({
  joke: new RunnablePassthrough(),
  word_count: RunnableLambda.from(word_count),
});

const final_chain = RunnableSequence.from([joke_gen_chain, parallel_chain]);

const run = async () => {
  try {
    const result = await final_chain.invoke({
      topic: "Your Eyes",
    });
    console.log("Word Count: ", result.word_count);
    console.log(result.joke);
  } catch (err) {
    console.error("❌ Error:", err);
  }
};

run();
