import { config } from "dotenv";
import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { ChatPromptTemplate } from "@langchain/core/prompts";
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
const personSchema = z.object({
  name: z.string().describe("Name of the person"),
  age: z.number().int().gt(18).describe("Age of the person (must be over 18)"),
  city: z.string().describe("City the person belongs to"),
});

// 3. Create output parser from Zod schema
const parser = StructuredOutputParser.fromZodSchema(personSchema);

// 4. Create prompt template
const prompt = ChatPromptTemplate.fromTemplate(
  `Generate the name, age and city of a fictional {place} person.\n{format_instructions}`,
);

// 5. Chain: Prompt → Model → Parser
const chain = RunnableSequence.from([
  async (input) =>
    await prompt.format({
      ...input,
      format_instructions: parser.getFormatInstructions(),
    }),
  model,
  parser,
]);

// 6. Run the chain
const run = async () => {
  try {
    const result = await chain.invoke({ place: "Kepler-452b" });
    console.log(result);
  } catch (err) {
    console.error("❌ Error:", err);
  }
};

run();
