import { config } from "dotenv";
import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { ChatMistralAI } from "@langchain/mistralai";
import { PromptTemplate } from "@langchain/core/prompts";
import { StringOutputParser } from "@langchain/core/output_parsers";
import { RunnableMap } from "@langchain/core/runnables";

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
  template:
    "Generate a short and simple notes from the following text.\n{text}",
  inputVariables: ["text"],
});

const prompt2 = new PromptTemplate({
  template: "Generate 5 short question answers on the following text.\n{text}",
  inputVariables: ["text"],
});

const prompt3 = new PromptTemplate({
  template:
    "Merge the provided notes and quiz into a single document.\n notes :{notes}\n quiz :{quiz}",
  inputVariables: ["notes", "quiz"],
});

const parser = new StringOutputParser();

const parallelChain = RunnableMap.from({
  // RunnableParallel is deprecated, recommend RunnableMap
  notes: prompt1.pipe(GeminaiModel).pipe(parser),
  quiz: prompt2.pipe(MistralModel).pipe(parser),
});

const mergeChain = prompt3.pipe(GeminaiModel).pipe(parser);

const chain = parallelChain.pipe(mergeChain);

const text = `Introduction to Solana
What is Solana?

Solana is a blockchain built for mass adoption. It's a high performance network that is utilized for a range of use cases, including finance, NFTs, payments, and gaming. Solana operates as a single global state machine, and is open, interoperable and decentralized.

The Solana Mobile Documentation Site provides resources for the development of the mobile ecosystem of Solana.
Learning resources
Core concepts

To learn more about Solana's core concepts see the Solana Docs. These are official docs about fundmental concepts about Solana like network architecture, Solana accounts, transactions, and on-chain programs.
Solana Development Resources

Solana Developer Docs: High level documentation geared towards general Solana development.

Solana Cookbook: A developer resource for essential concepts, code snippets, and references for Solana dApps.

Solana Playground: An online Solana On-chain program editor with integrated beginner tutorials.

SolDev: High quality tutorials explaining Solana On-chain and Web programming from scratch.`;

const run = async () => {
  try {
    const result = await chain.invoke({ text: text });
    console.log(result);
  } catch (err) {
    console.error("❌ Error:", err);
  }
};

run();
