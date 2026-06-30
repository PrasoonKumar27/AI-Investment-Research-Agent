import { StateGraph, START, END } from "@langchain/langgraph";
import { AgentState } from "./state";
import { generateQueriesNode, searchNode, analyzeNode, decideNode } from "./nodes";

const builder = new StateGraph(AgentState)
  .addNode("generateQueries", generateQueriesNode)
  .addNode("search", searchNode)
  .addNode("analyze", analyzeNode)
  .addNode("decide", decideNode)
  .addEdge(START, "generateQueries")
  .addEdge("generateQueries", "search")
  .addEdge("search", "analyze")
  .addEdge("analyze", "decide")
  .addEdge("decide", END);

export const graph = builder.compile();
