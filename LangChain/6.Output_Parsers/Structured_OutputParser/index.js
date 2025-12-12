import { config } from "dotenv";
import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { PromptTemplate } from "@langchain/core/prompts";
import { StructuredOutputParser } from "@langchain/core/output_parsers";
import { RunnableSequence } from "@langchain/core/runnables";
import { z } from "zod";

config();

const model = new ChatGoogleGenerativeAI({
  model: "gemini-1.5-flash",
  temperature: 0.7,
  maxOutputTokens: 1024,
  apiKey: process.env.GOOGLE_API_KEY,
});

// 2. Define Zod schema
const zodSchema = z.object({
  fact_1: z.string().describe("Fact 1 about the topic"),
  fact_2: z.string().describe("Fact 2 about the topic"),
  fact_3: z.string().describe("Fact 3 about the topic"),
});

// 3. Create output parser from Zod schema
const parser = StructuredOutputParser.fromZodSchema(zodSchema);

// 4. Create prompt template
const prompt = new PromptTemplate({
  template: "Give 3 facts about {topic}\n{format_instructions}",
  inputVariables: ["topic"],
  partialVariables: {
    format_instructions: parser.getFormatInstructions(),
  },
});

// 5. Chain: Prompt → Model → Parser
const chain = RunnableSequence.from([prompt, model, parser]);

// 6. Run the chain
const run = async () => {
  try {
    const result = await chain.invoke({ topic: "black hole" });
    console.log("🧠 Facts:\n", result);
  } catch (err) {
    console.error("❌ Error:", err);
  }
};

run();
