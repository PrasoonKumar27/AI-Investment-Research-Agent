import { Annotation } from "@langchain/langgraph";

export const AgentState = Annotation.Root({
  companyName: Annotation<string>(),
  searchQueries: Annotation<string[]>(),
  researchData: Annotation<string>(),
  analysis: Annotation<string>(),
  decision: Annotation<string>(),
  reasoning: Annotation<string>(),
});
