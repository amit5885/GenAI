import { config } from "dotenv";
import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { PromptTemplate } from "@langchain/core/prompts";
import {
  StringOutputParser,
  StructuredOutputParser,
} from "@langchain/core/output_parsers";
import { z } from "zod";
import { RunnableBranch, RunnableLambda } from "@langchain/core/runnables";

config();

const FeedbackSchema = z.object({
  sentiment: z
    .enum(["positive", "negative"])
    .describe("Give the sentiment of the feedback"),
});

const GeminaiModel = new ChatGoogleGenerativeAI({
  model: "gemini-1.5-flash",
  temperature: 0.7,
  maxOutputTokens: 1024,
  apiKey: process.env.GOOGLE_API_KEY,
});

const Str_Parser = new StringOutputParser();
const Sentiment_Parser = StructuredOutputParser.fromZodSchema(FeedbackSchema);

const prompt1 = new PromptTemplate({
  template:
    "Classify the sentiment of the following feedback text into positive or negative.\n{feedback} \n{format_instructions}",
  inputVariables: ["feedback"],
  partialVariables: {
    format_instructions: Sentiment_Parser.getFormatInstructions(),
  },
});

const classifierChain = prompt1.pipe(GeminaiModel).pipe(Sentiment_Parser);

const prompt2 = new PromptTemplate({
  template:
    "Write a professional and appreciative response to this positive feedback.\n{feedback}.",
  inputVariables: ["feedback"],
});

const prompt3 = new PromptTemplate({
  template:
    "Write a professional and empathetic response to this negative feedback, acknowledging the concern and offering to help.\n{feedback}.",
  inputVariables: ["feedback"],
});

// Fixed: Create a proper enrichment function that preserves the original feedback
const enrichWithFeedback = RunnableLambda.from(async (input) => {
  // First get the classification
  const classificationResult = await classifierChain.invoke({
    feedback: input.feedback,
  });

  // Then combine it with the original feedback
  return {
    ...classificationResult,
    feedback: input.feedback,
  };
});

// Fixed: Proper branch chain structure
const branch_chain = RunnableBranch.from([
  [
    (x) => x.sentiment === "positive",
    prompt2.pipe(GeminaiModel).pipe(Str_Parser),
  ],
  [
    (x) => x.sentiment === "negative",
    prompt3.pipe(GeminaiModel).pipe(Str_Parser),
  ],
  // Default case
  RunnableLambda.from(() => "Sorry, I don't understand!"),
]);

// Fixed: Use enrichWithFeedback directly, then pipe to branch_chain
const chain = enrichWithFeedback.pipe(branch_chain);

const run = async () => {
  try {
    const result = await chain.invoke({
      feedback: "This is one of the best books I have ever read.",
    });
    console.log(result);
  } catch (err) {
    console.error("❌ Error:", err);
  }
};

run();
