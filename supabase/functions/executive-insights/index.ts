// Executive Insights Edge Function

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface InsightRequest {
  toolName: string;
  calculationData: Record<string, unknown>;
  benchmarks?: Record<string, number>;
}

interface InsightSection {
  type: "summary" | "risk" | "opportunity" | "recommendation";
  title: string;
  content: string;
}

Deno.serve(async (req: Request) => {
  // Handle CORS preflight
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { toolName, calculationData, benchmarks } = await req.json() as InsightRequest;

    console.log(`Generating insights for: ${toolName}`);
    console.log("Calculation data:", JSON.stringify(calculationData));

    // Build the prompt for AI analysis
    const systemPrompt = `You are an elite manufacturing intelligence analyst providing executive-level insights. 
Your analysis should be:
- Concise and actionable
- Written in a professional, authoritative tone suitable for C-suite executives
- Focused on business impact, risks, and opportunities
- Based on industry best practices and benchmarks

Respond with a JSON array of insight objects, each with:
- type: "summary" | "risk" | "opportunity" | "recommendation"
- title: Short title (2-4 words)
- content: Insight text (1-3 sentences)

Provide 3-5 insights total.`;

    const userPrompt = `Analyze this ${toolName} calculation for a manufacturing executive:

Data: ${JSON.stringify(calculationData, null, 2)}
${benchmarks ? `Industry Benchmarks: ${JSON.stringify(benchmarks, null, 2)}` : ""}

Provide executive-level insights focusing on:
1. Overall performance summary
2. Key risks or concerns
3. Improvement opportunities
4. Recommended next actions`;

    // Call Lovable AI Gateway
    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${Deno.env.get("LOVABLE_API_KEY")}`,
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        temperature: 0.7,
        max_tokens: 1000,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("AI Gateway error:", errorText);
      throw new Error(`AI Gateway error: ${response.status}`);
    }

    const aiResponse = await response.json();
    const content = aiResponse.choices?.[0]?.message?.content || "";

    console.log("AI Response:", content);

    // Parse the JSON response
    let insights: InsightSection[] = [];
    try {
      // Extract JSON from the response (handle markdown code blocks)
      const jsonMatch = content.match(/\[[\s\S]*\]/);
      if (jsonMatch) {
        insights = JSON.parse(jsonMatch[0]);
      }
    } catch (parseError) {
      console.error("Error parsing AI response:", parseError);
      // Generate fallback insights
      insights = generateFallbackInsights(toolName, calculationData);
    }

    return new Response(
      JSON.stringify({ insights }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (error) {
    console.error("Error in executive-insights function:", error);
    
    return new Response(
      JSON.stringify({ 
        error: "Failed to generate insights",
        insights: generateFallbackInsights("Calculator", {})
      }),
      {
        status: 200, // Return 200 with fallback data
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});

function generateFallbackInsights(toolName: string, data: Record<string, unknown>): InsightSection[] {
  return [
    {
      type: "summary",
      title: "Analysis Complete",
      content: `Your ${toolName} calculation has been processed. Review the metrics against your operational targets for actionable insights.`,
    },
    {
      type: "recommendation",
      title: "Next Steps",
      content: "Consider saving this calculation for trend analysis. Compare results with industry benchmarks to identify improvement opportunities.",
    },
  ];
}
