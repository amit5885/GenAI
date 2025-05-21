import type { NextApiRequest, NextApiResponse } from "next";
import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { promptTemplate } from "../../utils/promptTemplate";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method Not Allowed" });
  }

  const { paper_input, style_input, length_input } = req.body;

  const prompt = promptTemplate({ paper_input, style_input, length_input });

  const model = new ChatGoogleGenerativeAI({
    model: "gemini-1.5-flash",
    temperature: 0,
    apiKey: process.env.GOOGLE_API_KEY!,
  });

  try {
    const response = await model.invoke(prompt);
    res.status(200).json({ result: response.content });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to summarize" });
  }
}
