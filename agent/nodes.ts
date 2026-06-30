import { ChatOpenAI } from "@langchain/openai";

import { AgentState } from "./state";

class TavilySearchResults {
  constructor(private config: { maxResults: number }) {}
  
  async invoke(query: string) {
    const apiKey = process.env.TAVILY_API_KEY;
    if (!apiKey) throw new Error("TAVILY_API_KEY is not set.");
    const res = await fetch("https://api.tavily.com/search", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ api_key: apiKey, query, search_depth: "basic", max_results: this.config.maxResults })
    });
    if (!res.ok) throw new Error("Tavily search failed");
    const data = await res.json();
    return data.results.map((r: any) => `${r.title}: ${r.content}`).join("\n");
  }
}

// Setup LLM
const llm = new ChatOpenAI({
  modelName: "gpt-4o-mini",
  temperature: 0.2,
});

export async function generateQueriesNode(state: typeof AgentState.State) {
  const prompt = `You are an expert investment researcher. Generate 3 specific search queries to research the company: ${state.companyName}. Focus on recent news, financial performance, and market sentiment. Output ONLY a JSON array of strings.`;
  
  const response = await llm.invoke(prompt);
  let queries: string[] = [];
  
  try {
     const cleaned = response.content.toString().replace(/\`\`\`json/g, "").replace(/\`\`\`/g, "").trim();
     queries = JSON.parse(cleaned);
  } catch(e) {
     queries = [`${state.companyName} stock news`, `${state.companyName} financials`, `${state.companyName} market sentiment`];
  }
  
  return { searchQueries: queries };
}

export async function searchNode(state: typeof AgentState.State) {
  let allResults = "";
  
  if (!process.env.TAVILY_API_KEY) {
     console.warn("TAVILY_API_KEY is not set. Using mock search results for demonstration.");
     allResults = `Mock Data: ${state.companyName} is showing strong revenue growth this quarter but faces regulatory headwinds in Europe. The market sentiment is cautiously optimistic due to recent product announcements. Financials indicate a healthy cash flow, but increased R&D spending might impact short-term profitability.`;
     return { researchData: allResults };
  }

  const tavily = new TavilySearchResults({ maxResults: 3 });
  for (const query of state.searchQueries || []) {
    try {
      const results = await tavily.invoke(query);
      allResults += `\nResults for "${query}":\n${results}\n`;
    } catch(e) {
      console.error(e);
      allResults += `\nError searching for "${query}"\n`;
    }
  }
  return { researchData: allResults };
}

export async function analyzeNode(state: typeof AgentState.State) {
  const prompt = `Analyze the following research data for ${state.companyName} and summarize the key pros, cons, and overall financial health.\n\nData:\n${state.researchData}`;
  const response = await llm.invoke(prompt);
  return { analysis: response.content.toString() };
}

export async function decideNode(state: typeof AgentState.State) {
  const prompt = `Based on the following analysis for ${state.companyName}, make a final investment decision.
  
  Analysis:
  ${state.analysis}
  
  You must decide whether to "INVEST" or "PASS". 
  Return ONLY a JSON object with exactly two keys: "decision" (either "INVEST" or "PASS") and "reasoning" (a detailed paragraph explaining why based on the analysis).`;
  
  const response = await llm.invoke(prompt);
  try {
      const cleaned = response.content.toString().replace(/\`\`\`json/g, "").replace(/\`\`\`/g, "").trim();
      const parsed = JSON.parse(cleaned);
      return { decision: parsed.decision, reasoning: parsed.reasoning };
  } catch (e) {
      return { decision: "PASS", reasoning: "Failed to parse the final decision due to unexpected format." };
  }
}
