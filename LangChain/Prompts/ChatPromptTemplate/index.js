import {
  ChatPromptTemplate,
  SystemMessagePromptTemplate,
  HumanMessagePromptTemplate,
} from "@langchain/core/prompts";

// Create the template properly
const chatTemplate = ChatPromptTemplate.fromMessages([
  SystemMessagePromptTemplate.fromTemplate(
    "You are a helpful {domain} expert.",
  ),
  HumanMessagePromptTemplate.fromTemplate(
    "Explain in simple terms, what is {topic}",
  ),
]);

// Now invoke the template with your variables
const prompt = await chatTemplate.invoke({
  domain: "Physics",
  topic: "Gravity",
});

console.log(prompt);
