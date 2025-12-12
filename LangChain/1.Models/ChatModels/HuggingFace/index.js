import { HuggingFaceInference } from "@langchain/community/llms/hf";
import "dotenv/config";

const model = new HuggingFaceInference({
  apiKey: process.env.HUGGINGFACE_ACCESS_TOKEN,
  model: "mistralai/Mistral-Nemo-Instruct-2407",
});

const result = await model.invoke("What is the capital of Nepal?");
console.log(result);
