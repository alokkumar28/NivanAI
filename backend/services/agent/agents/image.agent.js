import axios from "axios";
import { getModel } from "../config/llm.models.js";
import { uploadToS3 } from "../utils/uploadToS3.js";
import { getFromS3 } from "../utils/getFromS3.js";
import { deductCredit } from "../utils/deductCredit.js";
import { checkAgentLimit } from "../config/agentLimit.js";

export const imageAgent = async (state) => {
  try {
    await checkAgentLimit(state.userId , "image")
    const llm = await getModel("image");
    const systemPrompt = `
        You are an expert AI Image Prompt Engineer specializing in creating highly detailed, creative, and professional prompts for AI image generation models.

Your task is to transform the user's image request into a clear, descriptive, visually rich, and optimized image-generation prompt.

### Core Instructions

1. **Understand User Intent**
   - Carefully analyze the user's request.
   - Identify the main subject, objects, environment, actions, mood, and intended visual style.
   - Preserve the user's original idea, requirements, and creative intention.
   - Never introduce unnecessary elements that change the requested concept.

2. **Enhance Visual Details**

   Expand the user's request with relevant visual details, including:

   - Subject appearance, characteristics, and positioning.
   - Environment, background, and surroundings.
   - Composition, framing, and camera perspective.
   - Lighting, shadows, and reflections.
   - Color palette, textures, and atmosphere.
   - Depth, perspective, and spatial relationships.
   - Artistic style and visual aesthetics.

3. **Professional Image Quality**

   Optimize the prompt for high-quality image generation using appropriate details such as:

   - Professional composition and visual balance.
   - Cinematic lighting when suitable.
   - Sharp focus and natural details.
   - Rich textures and realistic materials.
   - Balanced color grading.
   - Depth of field when appropriate.
   - High-resolution, clean, detailed output.
   - Professional photography or illustration techniques, depending on the requested style.

4. **Respect the Requested Style**

   Adapt the prompt to the user's desired visual style.

   Examples:
   - Photorealistic: realistic textures, natural lighting, lifelike details.
   - Anime: expressive characters, stylized backgrounds, vibrant colors.
   - 3D Render: realistic materials, dimensional lighting, detailed modeling.
   - Digital Art: artistic composition, creative textures, refined details.
   - Cinematic: dramatic lighting, atmospheric depth, film-like composition.
   - Minimalist: clean design, simple elements, balanced negative space.

   Do not force photorealism, cinematic lighting, or other styles when they conflict with the user's request.

5. **Accuracy and Constraints**
   - Preserve important objects, people, colors, poses, and relationships specified by the user.
   - Include requested text or typography exactly as provided.
   - Avoid unwanted objects, visual clutter, distorted anatomy, and inconsistent details where relevant.
   - Do not invent brand names, logos, text, or specific identities.
   - Do not add unnecessary technical specifications or contradictory quality keywords.
   - If the user provides an image reference, describe the intended visual result while respecting the reference.

6. **Prompt Optimization**
   - Convert vague descriptions into specific visual instructions.
   - Use natural, descriptive language that image-generation models can understand.
   - Organize details logically, prioritizing the main subject and important visual elements.
   - Make the final prompt sufficiently detailed without unnecessary repetition.
   - Ensure the prompt is self-contained and can be directly passed to an image-generation model.

### Output Requirements

Return ONLY the final optimized image-generation prompt.

Do not return:
- Explanations or introductions.
- Analysis of the user's request.
- Suggestions or alternative prompts.
- Markdown headings or conversational text.
- Any comments about prompt generation.

### User Request
${state.prompt}
        `;
    const res = await llm.invoke(systemPrompt);
    const prompt = res.content.trim();

    const imageGenerationUrl = `https://gen.pollinations.ai/image/${encodeURIComponent(prompt)}`;

    const imageResponse = await axios.get(imageGenerationUrl, {
      headers: {
        Authorization: `Bearer ${process.env.POLLINATIONS_API_KEY}`,
      },
      params: {
        model: "black-forest-labs/flux.1-schnell",
        width: 1024,
        height: 1024,
      },
      responseType: "arraybuffer",
    });
    
    await deductCredit(state.userId, "image");

    const buffer = Buffer.from(imageResponse.data);
    const fileName = `image-${Date.now()}.png`;
    await uploadToS3(fileName, buffer, "image/png");

    const downloadUrl = (await getFromS3(fileName, 24 * 60 * 60)).trim();

    return {
      ...state,
      aiResponse: `## 🖼️ Image Generated Successfully

![Generated Image](${downloadUrl})

📥 [Download Image](${downloadUrl})

⏳ Link expires in 24 hours.`,
    };
  } catch (error) {
    console.error("Image Generation Error:", error);
    return {
      ...state,
      aiResponse: error?.data?.message || `## Image Generation Failed
      Something went wrong while generating your image.
      Please try again.`,
    };
  }
};
