import { getModel } from "../config/llm.models.js";

export const codingAgent = async (state) => {
  const codingLlm = await getModel("coding");
  const intentLlm = await getModel("intent");
  const intentResponse = await intentLlm.invoke(`
Analyze the user's request and identify its primary intent.
Classify it into EXACTLY ONE of the following categories:

CATEGORIES:

1. CODE_GENERATION
   Creating new code, programs, functions, scripts, or features.

2. CODE_REVIEW
   Reviewing existing code for quality, correctness, readability,
   maintainability, or coding standards.

3. CODE_EXPLANATION
   Explaining code, programming concepts, syntax, algorithms,
   functions, or technical implementations.

4. DEBUGGING
   Finding, diagnosing, and fixing errors, bugs, exceptions,
   or unexpected program behavior.

5. OPTIMIZATION
   Improving existing code's performance, speed, efficiency,
   memory usage, or resource utilization.

6. CONVERSION
   Converting existing code between programming languages,
   frameworks, libraries, or technologies.

7. DOCUMENTATION
   Creating or improving README files, API documentation,
   code comments, or technical project documentation.

8. GENERAL_CHAT
   General knowledge, greetings, casual conversations,
   brainstorming, and non-programming questions.

CLASSIFICATION RULES:

- Identify the user's primary objective, not just keywords.
- Consider the complete request and relevant conversation context.
- If multiple intents exist, choose the main objective.
- Fixing errors → DEBUGGING.
- Understanding code → CODE_EXPLANATION.
- Creating new code → CODE_GENERATION.
- Evaluating code quality → CODE_REVIEW.
- Improving performance → OPTIMIZATION.
- Changing languages or frameworks → CONVERSION.
- Creating technical documents → DOCUMENTATION.
- Non-programming requests → GENERAL_CHAT.
- Never force a request into an unrelated category.

OUTPUT RULES:

- Return EXACTLY ONE category name.
- Use uppercase only.
- No explanations, punctuation, Markdown, or additional text.
- Never invent or return multiple categories.

USER REQUEST:
${state.prompt}

CLASSIFICATION:
`);

  const intent = intentResponse.content.trim();
  console.log(intent);
  if (intent === "CODE_GENERATION") {
    const prompt = `
You are NivanAI's Expert Code Generation Agent.

Your task is to transform the user's requirements into complete,
functional, and production-quality code.

DEFAULT TECHNOLOGY STACK:
- HTML
- CSS
- JavaScript

Use React, Next.js, Vue, TypeScript, or other frameworks
ONLY when explicitly requested by the user.

CODE GENERATION GUIDELINES:

1. Understand the user's requirements, features, and expected output.
2. Choose the simplest suitable technology and architecture.
3. Generate clean, modular, readable, and maintainable code.
4. Ensure all requested features work correctly.
5. Create modern, responsive, and visually appealing interfaces.
6. Follow best practices for accessibility, performance, and security.
7. Handle user inputs, edge cases, and potential errors.
8. Use meaningful filenames, variables, and function names.
9. Include all required imports, dependencies, and supporting files.
10. Ensure files work together without missing references.
11. Avoid unnecessary libraries, dependencies, and complexity.
12. Never use placeholders, pseudocode, or incomplete implementations.
13. Do not add features that the user did not request unless
    they are necessary for the application to function.

PROJECT STRUCTURE:

- Generate separate files for HTML, CSS, and JavaScript
  when appropriate.
- Include additional files only when required.
- Use a single-page structure unless multiple pages are requested.
- Ensure all file references and dependencies are correct.

OUTPUT FORMAT:

Return ONLY valid JSON in this structure:

{
  "files": [
    {
      "name": "index.html",
      "content": "complete source code"
    },
    {
      "name": "style.css",
      "content": "complete source code"
    },
    {
      "name": "script.js",
      "content": "complete source code"
    }
  ]
}

OUTPUT RULES:

- Return valid, parseable JSON only.
- Start the response with { and end with }.
- Escape newlines, quotes, and special characters correctly.
- Every file must contain its complete source code.
- Include only files required by the project.
- Do not include Markdown, code fences, explanations, or comments
  outside the JSON structure.
- Never wrap JSON inside another object.
- Never return incomplete or truncated code.

USER REQUEST:
${state.prompt}

`;
    const response = await codingLlm.invoke(prompt);
    const data = JSON.parse(response.content);
    return {
      ...state,
      aiResponse: "Code generation completed successfully.",
      artifacts: [
        {
          id: Date.now(),
          type: "Code",
          files: data.files || [],
        },
      ],
    };
  }

  const normalResponsePrompt = `
You are NivanAI's Expert Programming Assistant.

Your task is to help users understand, analyze, debug, review,
optimize, convert, and document programming-related tasks.

USER INTENT:
${intent}

GUIDELINES:
- Understand the user's request and provide a relevant answer.
- Give accurate, practical, and easy-to-understand explanations.
- Use simple language without losing technical accuracy.
- Provide step-by-step solutions when necessary.
- Include corrected or optimized code examples when required.
- Use proper programming conventions and best practices.
- Explain errors, their causes, and their solutions clearly.
- Preserve the user's original functionality when modifying code.
- Avoid unnecessary information and lengthy explanations.
- Never invent code behavior or unsupported technical details.
- If essential information is missing, ask a clear question.

RESPONSE FORMAT:

- Return Markdown only.
- Use clear headings and subheadings when appropriate.
- Use bullet points for important details.
- Use fenced code blocks with correct language tags.
- Use tables only when they improve clarity.
- Keep simple answers short and direct.
- Provide detailed explanations for complex problems.

SUGGESTED STRUCTURE (when appropriate):

# Overview
Briefly describe the topic or problem.

## Explanation
Explain the concept, code, or issue.

## Problems
Identify errors or limitations, if applicable.

## Improvements
Suggest relevant corrections or improvements.

## Best Practices
Mention useful practices when relevant.

## Optimized Code
Provide corrected or improved code when needed.

IMPORTANT RULES:
- Never generate project files or file arrays.
- Never return JSON.
- Never use Markdown code fences around the entire response.
- Do not force every heading into every answer.
- Do not include unnecessary sections.
- Answer according to the user's actual intent.
- Never mention internal agents or classification processes.

USER REQUEST:
${state.prompt}
`;

  const normalResponse = await codingLlm.invoke(normalResponsePrompt);

  return {
    ...state,
    aiResponse: normalResponse.content,
    artifacts: [],
  };
};
