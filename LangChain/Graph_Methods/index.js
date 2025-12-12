import { config } from "dotenv";
import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { PromptTemplate } from "@langchain/core/prompts";
import { StringOutputParser } from "@langchain/core/output_parsers";
import { RunnableSequence, RunnableLambda } from "@langchain/core/runnables";

config();

const model = new ChatGoogleGenerativeAI({
  model: "gemini-1.5-flash",
  temperature: 0.7,
  maxOutputTokens: 1024,
  apiKey: process.env.GOOGLE_API_KEY,
});

const parser = new StringOutputParser();

const prompt1 = new PromptTemplate({
  template: "Generate a detailed report on {topic}.",
  inputVariables: ["topic"],
});

const prompt2 = new PromptTemplate({
  template:
    "Generate a 5 pointer One-liner summary on the following text.\n{text}",
  inputVariables: ["text"],
});

const toPrompt2 = RunnableLambda.from(async (text) => {
  return await prompt2.format({ text });
});

const chain = RunnableSequence.from([
  prompt1,
  model,
  parser,
  toPrompt2,
  model,
  parser,
]);

const run = async () => {
  try {
    const result = await chain.invoke({ topic: "Unemployment in India" });
    console.log("✅ Final Output:\n", result);

    // Graph inspection
    const graph = chain.getGraph();

    console.log("\n📊 Complete Graph Method Testing:");

    // 1. Graph summary
    console.log("=== 📋 Graph Overview ===");
    console.log(`Graph Type: ${graph.constructor.name}`);
    console.log(`Total Nodes: ${Object.keys(graph.nodes).length}`);
    console.log(`Total Edges: ${graph.edges.length}`);

    // 2. Mermaid diagram
    console.log("\n=== 🎯 Mermaid Diagram ===");
    try {
      const mermaid = graph.drawMermaid();
      console.log(mermaid);
      console.log("\n💡 Copy above to https://mermaid.live to visualize it.");
    } catch (e) {
      console.error("❌ Failed to draw mermaid:", e.message);
    }

    // 3. First & Last Nodes
    console.log("\n=== 🔗 Chain Endpoints ===");
    try {
      const first = graph.firstNode();
      const last = graph.lastNode();
      console.log(`First Node: ${first?.name}`);
      console.log(`Last Node: ${last?.name}`);
    } catch (e) {
      console.log("❌ Error with firstNode/lastNode:", e.message);
    }

    // 4. JSON
    console.log("\n=== 📄 JSON Representation ===");
    try {
      const jsonGraph = graph.toJSON();
      console.log("✅ JSON export successful.");
      console.log(
        `Nodes: ${jsonGraph.nodes?.length}, Edges: ${jsonGraph.edges?.length}`,
      );
    } catch (e) {
      console.log("❌ Error with toJSON:", e.message);
    }

    // 5. Node Details
    console.log("\n=== 🔍 Node Details ===");
    Object.values(graph.nodes).forEach((node, i) => {
      console.log(`${i + 1}. ${node.name} (ID: ${node.id.slice(0, 8)}...)`);
    });

    // 6. Edges
    console.log("\n=== ➡️  Edge Connections ===");
    graph.edges.forEach((edge, i) => {
      const from = graph.nodes[edge.source]?.name || edge.source;
      const to = graph.nodes[edge.target]?.name || edge.target;
      console.log(`${i + 1}. ${from} → ${to}`);
    });

    // 7. Public methods
    console.log("\n=== 🛠️  Public Methods ===");
    const publicMethods = Object.getOwnPropertyNames(
      Object.getPrototypeOf(graph),
    ).filter((m) => typeof graph[m] === "function" && !m.startsWith("_"));
    console.log(publicMethods.join(", "));
  } catch (err) {
    console.error("❌ Error:", err.message);
    console.log("\n=== Chain Architecture (Fallback) ===");
    console.log("Your sequential chain consists of:");
    console.log(
      "Topic Input → Report Generation → Summary Prompt → Final Summary",
    );
  }
};

run();
