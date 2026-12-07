import { ChatGroq } from "@langchain/groq";
import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import dotenv from "dotenv";
import { ChatOpenRouter } from "@langchain/openrouter";
dotenv.config();

const groq = new ChatGroq({
  model: "openai/gpt-oss-120b",
});

const gemini = new ChatGoogleGenerativeAI({
  model: "gemini-3.8-flash",
});

const openRouter = new ChatOpenRouter({
  model: "deepseek/deepseek-chat",
  temperature: 0,
  maxTokens: 2000,
});

export const getModel = async (agent) => {
  switch (agent) {
    case "router":
      return groq;
      break;
    case "chat":
      return groq;
      break;
    case "search":
      return groq;
      break;
    case "coding":
      return groq;
      break;
    case "pdf":
      return groq;
      break;
    case "ppt":
      return groq;
      break;
    case "image":
      return groq;
      break;
    case "imageAnalyzer":
      return groq;
      break;
    case "pdfRag":
      return groq;
      break;
    default:
      return groq;
      break;
  }
};

