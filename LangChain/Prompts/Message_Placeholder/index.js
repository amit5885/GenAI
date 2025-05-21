import {
  ChatPromptTemplate,
  MessagesPlaceholder,
} from "@langchain/core/prompts";
import { HumanMessage, AIMessage } from "@langchain/core/messages";
import { readFile } from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";

// Needed because you're using ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// then use the correct path
const chatHistoryPath = path.join(__dirname, "chat_history.txt");

const chat_template = ChatPromptTemplate.fromMessages([
  ["system", "You are a helpful customer support agent"],
  new MessagesPlaceholder("chat_history"),
  ["human", "{query}"],
]);

async function main() {
  const chatHistory = [];

  // Load chat history from file
  try {
    const data = await readFile(chatHistoryPath, "utf-8");

    const lines = data.split("\n").filter((line) => line.trim() !== "");
    for (const line of lines) {
      if (line.startsWith("HumanMessage")) {
        const content =
          line.match(/content="(.*)"/)?.[1]?.replace(/\\"/g, '"') || "";
        chatHistory.push(new HumanMessage(content));
      } else if (line.startsWith("AIMessage")) {
        const content =
          line.match(/content="(.*)"/)?.[1]?.replace(/\\"/g, '"') || "";
        chatHistory.push(new AIMessage(content));
      }
    }
  } catch (err) {
    console.error("Error reading chat history:", err);
    return;
  }

  console.log("Chat history:", chatHistory);

  // Create prompt
  const prompt = await chat_template.invoke({
    chat_history: chatHistory,
    query: "Where is my refund",
  });
  console.log("Prompt:", prompt);
}

main();
