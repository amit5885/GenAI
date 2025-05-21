import { config } from "dotenv";
import { ChatMistralAI } from "@langchain/mistralai";
import { z } from "zod";

config();

const model = new ChatMistralAI({
  model: "mistral-small-latest",
  temperature: 0,
  maxTokens: 1000,
  apiKey: process.env.MISTRAL_API_KEY,
});

// Define Zod schema for structured output
const reviewSchema = z.object({
  key_themes: z
    .array(z.string())
    .describe(
      "Write down all the key themes discussed in the review in a list",
    ),
  summary: z.string().describe("A brief summary of the review"),
  sentiment: z
    .enum(["positive", "negative", "neutral"])
    .describe(
      "Return sentiment of the review either negative, positive or neutral",
    ),
  pros: z.array(z.string()).describe("Write down all the pros inside a list"),
  cons: z.array(z.string()).describe("Write down all the cons inside a list"),
  name: z.string().nullable().describe("Write the name of the reviewer"),
});

// Create structured model
const structuredModel = model.withStructuredOutput(reviewSchema);

const reviewText = `
I recently upgraded to the Samsung Galaxy S24 Ultra, and I must say, it’s an absolute powerhouse! The Snapdragon 8 Gen 3 processor makes everything lightning fast—whether I’m gaming, multitasking, or editing photos. The 5000mAh battery easily lasts a full day even with heavy use, and the 45W fast charging is a lifesaver.

The S-Pen integration is a great touch for note-taking and quick sketches, though I don't use it often. What really blew me away is the 200MP camera—the night mode is stunning, capturing crisp, vibrant images even in low light. Zooming up to 100x actually works well for distant objects, but anything beyond 30x loses quality.

However, the weight and size make it a bit uncomfortable for one-handed use. Also, Samsung’s One UI still comes with bloatware—why do I need five different Samsung apps for things Google already provides? The $1,300 price tag is also a hard pill to swallow.

Pros:
Insanely powerful processor (great for gaming and productivity)
Stunning 200MP camera with incredible zoom capabilities
Long battery life with fast charging
S-Pen support is unique and useful
                                 
Review by Nitish Singh
`;

async function main() {
  try {
    console.log("Processing review...");
    const result = await structuredModel.invoke(reviewText);
    console.log("Result:", result);
    console.log(JSON.stringify(result, null, 2));
  } catch (error) {
    console.error("Error during invocation:", error);
    if (error.response) {
      console.error("API Response:", error.response.data);
    }
  }
}

main();
