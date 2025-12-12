import { config } from "dotenv";
import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { PromptTemplate } from "@langchain/core/prompts";
import { StringOutputParser } from "@langchain/core/output_parsers";
import { RunnableSequence, RunnableLambda } from "@langchain/core/runnables";

config();

const model = new ChatGoogleGenerativeAI({
  model: "gemini-1.5-flash",
  temperature: 0.7,
  maxOutputTokens: 1024,
  apiKey: process.env.GOOGLE_API_KEY,
});

const parser = new StringOutputParser();

const prompt1 = new PromptTemplate({
  template: "Generate a detailed report on {topic}.",
  inputVariables: ["topic"],
});

const prompt2 = new PromptTemplate({
  template:
    "Generate a 5 pointer One-liner summary on the following text.\n{text}",
  inputVariables: ["text"],
});

// const toPrompt2 = RunnableLambda.from(async (text) => {
//   return await prompt2.format({ text });
// });

// const chain = RunnableSequence.from([
//   prompt1,
//   model,
//   parser,
//   async (text) => await prompt2.format({ text }),
//   model,
//   parser,
// ]);

// const chain = prompt1
//   .pipe(model)
//   .pipe(parser)
//   .pipe(toPrompt2)
//   .pipe(model)
//   .pipe(parser);

const chain = prompt1
  .pipe(model)
  .pipe(parser)
  .pipe(async (text) => await prompt2.format({ text }))
  .pipe(model)
  .pipe(parser);

const run = async () => {
  try {
    const result = await chain.invoke({ topic: "Quantum Computing" });
    console.log(result);
  } catch (err) {
    console.error("❌ Error:", err);
  }
};

run();
