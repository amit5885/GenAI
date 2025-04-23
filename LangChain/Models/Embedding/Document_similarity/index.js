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

async function main() {
  const embedding = new HuggingFaceInferenceEmbeddings({
    apiKey: process.env.HUGGINGFACE_ACCESS_TOKEN,
    model: "sentence-transformers/all-MiniLM-L6-v2",
  });

  // Get embeddings
  const docEmbeddings = await embedding.embedDocuments(documents);
  const queryEmbedding = await embedding.embedQuery(query);

  // Calculate similarity scores
  const scores = docEmbeddings.map((docEmbedding) =>
    cosineSimilarity(queryEmbedding, docEmbedding),
  );

  // Find document with highest similarity
  let maxScore = -Infinity;
  let maxIndex = -1;

  scores.forEach((score, index) => {
    if (score > maxScore) {
      maxScore = score;
      maxIndex = index;
    }
  });

  console.log(query);
  console.log(documents[maxIndex]); //Kathmandu is the capital of Nepal.
  console.log("similarity score is:", maxScore); // 0.8839381424176767
}

// Define utility function for cosine similarity
function cosineSimilarity(vecA, vecB) {
  // Calculate dot product
  const dotProduct = vecA.reduce((sum, a, i) => sum + a * vecB[i], 0);

  // Calculate magnitudes
  const magnitudeA = Math.sqrt(vecA.reduce((sum, a) => sum + a * a, 0));
  const magnitudeB = Math.sqrt(vecB.reduce((sum, b) => sum + b * b, 0));

  // Calculate cosine similarity
  return dotProduct / (magnitudeA * magnitudeB);
}

main().catch(console.error);
