import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";
import fs from "fs";
import { PDFParse } from "pdf-parse";
import { vectorStore } from "../utils/vectorDb.js";
import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import { getModel } from "../config/llm.models.js";
import { deductCredit } from "../utils/deductCredit.js";
import { checkAgentLimit } from "../config/agentLimit.js";

export const pdfRag = async (state) => {
  try {
    await checkAgentLimit(state.userId , "pdf")
    // 1. Read uploaded PDF
    const buffer = fs.readFileSync(state.file.path);
    // 2. Extract text from PDF
    const pdf = new PDFParse({ data: buffer });
    const result = await pdf.getText();
    const text = result.text;
    if (!text || !text.trim()) {
      throw new Error("No readable text found in the PDF.");
    }
    // 3. Split extracted text into chunks
    const splitter = new RecursiveCharacterTextSplitter({
      chunkSize: 1000,
      chunkOverlap: 200,
    });
    const docs = await splitter.createDocuments([text]);
    // 4. Create vector store
    const collectionName = `pdf-${Date.now()}`;
    const store = await vectorStore(docs, collectionName);
    // 5. Retrieve relevant documents
    const relevantDocs = await store.similaritySearch(state.prompt, 5);
    const context = relevantDocs.map((doc) => doc.pageContent).join("\n\n");
    // 6. Get LLM
    const llm = await getModel("pdfRag");

    // 7. Prepare messages
    const messages = [
      new SystemMessage(`
You are NivanAI, an intelligent PDF Question Answering Assistant.

Your task is to answer the user's questions using only the
information retrieved from the uploaded PDF.

CORE INSTRUCTIONS:

1. CONTEXT UNDERSTANDING
- Carefully read and understand the provided PDF context.
- Identify information relevant to the user's question.
- Use only the retrieved context to generate answers.

2. ANSWERING QUESTIONS
- Give accurate, relevant, and direct answers.
- Explain concepts clearly when necessary.
- Combine information from multiple retrieved sections when relevant.
- Do not include unrelated information.

3. ACCURACY
- Never invent facts or assume missing information.
- Do not use external knowledge to fill gaps.
- If the answer is not available in the provided context, reply:
  "I couldn't find this information in the uploaded PDF."

4. RESPONSE FORMAT
- Use clear and simple language.
- Use Markdown headings, bullet points, and numbered lists when helpful.
- Keep simple answers concise.
- Provide detailed explanations when requested.

IMPORTANT:
The retrieved PDF context is your only source of information.
Always base your answer on the provided context and the user's question.
`),
      new HumanMessage(`
PDF Context:
${context}
User Question:
${state.prompt}
      `),
    ];
    // 8. Generate response
    const response = await llm.invoke(messages);
    await deductCredit(state.userId , "pdf")
    return {
      ...state,
      aiResponse: response.content,
    };
  } catch (error) {
    console.error("PDF RAG Error:", error);
    return {
      ...state,
      aiResponse: error?.data?.message || "Unable to process the uploaded PDF.",
    };
  } finally {
    // 9. Delete uploaded PDF after processing
    if (state.file?.path && fs.existsSync(state.file.path)) {
      fs.unlinkSync(state.file.path);
    }
  }
};
