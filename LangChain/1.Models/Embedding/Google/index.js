import { GoogleGenerativeAIEmbeddings } from "@langchain/google-genai";
import { TaskType } from "@google/generative-ai";
import "dotenv/config";

const documents = [
  "Paris is the capital of France.",
  "London is the capital of England.",
  "Tokyo is the capital of Japan.",
  "New York is the capital of the United States.",
  "Berlin is the capital of Germany.",
  "Kathmandu is the capital of Nepal.",
  "Rome is the capital of Italy.",
];

const embeddings = new GoogleGenerativeAIEmbeddings({
  model: "text-embedding-004", // 768 dimensions
  taskType: TaskType.RETRIEVAL_DOCUMENT,
  title: "Document title",
  apiKey: process.env.GOOGLE_API_KEY,
});

const res = await embeddings.embedDocuments(documents);
console.log(res);
