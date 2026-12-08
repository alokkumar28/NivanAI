import { checkAgentLimit } from "../config/agentLimit.js";
import { searchTool } from "../config/tavily.js";
import { deductCredit } from "../utils/deductCredit.js";

export const searchAgent = async (state) => {
  try {
    await checkAgentLimit(state.userId , "search")
    const results = await searchTool.invoke({
      query: state.prompt,
    });
    await deductCredit(state.userId, "search");
    // Keep only useful information
    const searchResults = {
      query: results.query,
      answer: results.answer,
      results: (results.results || []).slice(0, 3).map((item) => ({
        title: item.title,
        url: item.url,
        content: item.content?.slice(0, 1200),
      })),
    };
    console.log("Filtered Search Results:", searchResults);
    return {
      ...state,
      searchResults,
      images: results.images || [],
    };
  } catch (error) {
    console.error("Search agent error:", error);
    return {
      ...state,
      searchResults: null,
      images: [],
    };
  }
};
