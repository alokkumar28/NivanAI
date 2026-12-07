import { QdrantVectorStore } from "@langchain/qdrant";
import { embeddings } from "./embeddings.js";
import dotenv from "dotenv";
dotenv.config();
export const vectorStore = async (documents, collectionName) => {
  return await QdrantVectorStore.fromDocuments(documents, embeddings, {
    url: process.env.QDRANT_URL,
    collectionName,
  });
};
