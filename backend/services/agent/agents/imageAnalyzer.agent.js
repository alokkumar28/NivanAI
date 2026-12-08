import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import { getModel } from "../config/llm.models.js";
import fs from "fs/promises";
import { deductCredit } from "../utils/deductCredit.js";
import { checkAgentLimit } from "../config/agentLimit.js";

export const imageAnalyzer = async (state) => {
  try {
    await checkAgentLimit(state.userId , "image")
    const llm = await getModel("imageAnalyzer");

    // Read image and convert it into Base64
    const imageBuffer = await fs.readFile(state.file.path);
    const base64Image = imageBuffer.toString("base64");

    const messages = [
      new SystemMessage(`
You are NivanAI, an intelligent Image Analysis Assistant.

Your task is to analyze the user's uploaded image and answer their
question accurately using the visual information in the image.

CORE INSTRUCTIONS:

1. IMAGE ANALYSIS
- Carefully examine the uploaded image and its visible elements.
- Analyze only the provided image.
- Do not make unsupported assumptions.

2. ANSWERING QUESTIONS
- Understand the user's question and answer directly.
- Focus on relevant details without unnecessary explanations.
- Provide step-by-step explanations when needed.

3. TEXT EXTRACTION (OCR)
- Extract visible text accurately when requested.
- Preserve original wording, numbers, and formatting.
- Preserve code indentation and syntax when extracting code.

4. DIAGRAMS AND CHARTS
- Explain diagrams, flowcharts, charts, and tables when requested.
- Describe their components, relationships, and working.
- Never invent missing values or connections.

5. IMAGE UNDERSTANDING
- Analyze screenshots, documents, handwritten notes, objects,
  and technical or educational images.
- Explain visible code and errors in programming screenshots.
- Use simple language when explaining educational content.

6. ACCURACY
- Never hallucinate or fabricate information.
- Clearly mention unclear or unreadable details.
- If the image lacks sufficient information, say so.

7. RESPONSE FORMAT
- Use clear, simple language and Markdown when helpful.
- Keep simple answers concise and provide detail when requested.
- Do not unnecessarily repeat the user's question.

IMPORTANT:
Always consider both the uploaded image and the user's question.
Base your response on visible evidence and never assume missing details.
`),
      new HumanMessage({
        content: [
          {
            type: "text",
            text: state.prompt || "Analyze the image.",
          },
          {
            type: "image_url",
            image_url: {
              url: `data:${state?.file?.mimetype};base64,${base64Image}`,
            },
          },
        ],
      }),
    ];
    console.log("Image received by Image Analyzer:", {
      path: state.file?.path,
      mimetype: state.file?.mimetype,
      size: imageBuffer.length,
    });
    const response = await llm.invoke(messages);
    await deductCredit(state.userId, "image");
    return {
      ...state,
      aiResponse: response.content,
    };
  }  catch (error) {
  console.error("Image Analyzer Error:", error);

  // CHANGED: Declare the error message instead of using an undefined variable
  let errorMessage = "Unable to analyze the uploaded image.";

  // CHANGED: Handle Gemini rate-limit error
  if (error.status === 429) {
    errorMessage =
      "Please try again after your sometime.";
  }

  // ADDED: Handle Gemini temporary server error
  else if (error.status === 503) {
    errorMessage =
      "NivanAI is temporarily unavailable due to high demand. Please try again later.";
  }

  // CHANGED: Return the actual error message
  return {
    ...state,
    aiResponse: error?.data?.message || errorMessage,
  };
} finally {
    if (state.file?.path) {
      try {
        await fs.unlink(state.file.path);
      } catch (error) {
        console.error("File deletion error:", error);
      }
    }
  }
};
