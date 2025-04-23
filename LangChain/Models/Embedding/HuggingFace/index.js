import { HuggingFaceInferenceEmbeddings } from "@langchain/community/embeddings/hf";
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
const query = "What is the capital of Nepal?";

const embeddings = new HuggingFaceInferenceEmbeddings({
  apiKey: process.env.HUGGINGFACE_ACCESS_TOKEN,
  model: "sentence-transformers/all-MiniLM-L6-v2",
});

// const res = await embeddings.embedQuery(query);
const res = await embeddings.embedDocuments(documents);

console.log(res);
