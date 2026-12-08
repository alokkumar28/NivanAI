import { checkAgentLimit } from "../config/agentLimit.js";
import { getModel } from "../config/llm.models.js";
import { deductCredit } from "../utils/deductCredit.js";
import { generatePpt } from "../utils/generatePpt.js";
import { getFromS3 } from "../utils/getFromS3.js";
import { uploadToS3 } from "../utils/uploadToS3.js";

export const pptAgent = async (state) => {
  try {
    await checkAgentLimit(state.userId , "ppt")
    const llm = await getModel("ppt");

    const pptSystemPrompt = `
You are a professional PowerPoint designer.

Generate professional, engaging presentation content.

RULES:
1. Return ONLY valid JSON.
2. Use simple and concise language.
3. Maintain logical slide flow.
4. Each slide should communicate one main idea.
5. Prefer 3-5 meaningful bullet points.
6. Avoid repetition and unsupported facts.
7. Suggest one relevant visual for each slide.
8. Adapt the number of slides to the user's request.
9. Do not include any author name or attribution in the presentation.


STRUCTURE:
- Title slide
- Agenda
- Main content slides
- Summary
- Conclusion

OUTPUT FORMAT:

{
  "title": "Presentation Title",
  "subtitle": "Presentation Subtitle",
  "slides": [
    {
      "slideNumber": 1,
      "type": "title",
      "title": "Main Title",
      "subtitle": "Short Introduction",
      "points": [],
      "visualSuggestion": "Background illustration",
      "speakerNotes": "Presenter explanation"
    }
  ]
}

VALID TYPES:
title, agenda, content, comparison, process,
timeline, chart, image, quote, summary, conclusion.

Every slide must contain:
slideNumber, type, title, subtitle, points,
visualSuggestion, speakerNotes.

Use empty strings or arrays when necessary.
Return only valid JSON without Markdown.

USER REQUEST:
${state.prompt}
`;

    const response = await llm.invoke(pptSystemPrompt);
    await deductCredit(state.userId, "ppt");
    let content = response.content;
    const data = JSON.parse(content);

    const ppt = await generatePpt(data);
    const buffer = await ppt.write({
      outputType: "nodebuffer",
    });
    const filename = `ppt-${Date.now()}.pptx`;
    await uploadToS3(
      filename,
      buffer,
      "application/vnd.openxmlformats-officedocument.presentationml.presentation",
    );
    const downloadUrl = await getFromS3(filename, 24 * 60 * 60);

    return {
      ...state,
      aiResponse: `
## ✅ Presentation Generated Successfully

**${data.title}**

📥 [Download PPT](${downloadUrl})

⏳ Download link expires in 24 hours.
      `,
    };
  } catch (error) {
    console.error("PPT Agent Error:", error);
    return {
      ...state,
      aiResponse: error?.data?.message || "## Failed to generate presentation. Please try again.",
    };
  }
};
