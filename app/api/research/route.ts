import { NextResponse } from "next/server";
import { graph } from "@/agent/graph";

export async function POST(req: Request) {
  try {
    const { companyName } = await req.json();

    if (!companyName) {
      return NextResponse.json({ error: "Company name is required" }, { status: 400 });
    }

    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json({ error: "OPENAI_API_KEY is not set in environment variables." }, { status: 500 });
    }

    const initialState = {
      companyName,
      searchQueries: [],
      researchData: "",
      analysis: "",
      decision: "",
      reasoning: "",
    };

    // Run the graph
    const result = await graph.invoke(initialState);

    return NextResponse.json({
      decision: result.decision,
      reasoning: result.reasoning,
      analysis: result.analysis,
      queries: result.searchQueries,
    });
  } catch (error: any) {
    console.error("Agent error:", error);
    return NextResponse.json({ error: error.message || "An error occurred during research" }, { status: 500 });
  }
}
