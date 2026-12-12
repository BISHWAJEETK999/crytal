const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

type CoachRequest = {
  task?: "feedback" | "summary";
  employeeName?: string;
  scores?: { outputQuality: number; attendance: number; teamwork: number };
  comment?: string;
  reviews?: Array<{
    month: string;
    average: number;
    comment: string;
  }>;
};

const json = (body: Record<string, unknown>, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

Deno.serve(async (request: Request) => {
  if (request.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    const body = (await request.json()) as CoachRequest;
    const task = body.task ?? "feedback";
    const employeeName = body.employeeName ?? "the employee";
    const apiKey = Deno.env.get("GEMINI_API_KEY");

    if (!apiKey) {
      return json({
        mode: "fallback",
        suggestion: task === "summary"
          ? `${employeeName} is showing a steady performance pattern. Focus the next check-in on one concrete action that turns their strongest area into a repeatable habit.`
          : "Start with the specific contribution, name the impact it had, then close with one practical next step. For example: “Your work on the onboarding refresh made handoffs clearer for the team. Next month, bring that same clarity to the roadmap decisions.”",
      });
    }

    const prompt = task === "summary"
      ? `You are a thoughtful people manager writing a concise performance trend summary. Review the monthly data below for ${employeeName}. Mention the trend, one strength, and one useful focus area. Keep it to 3 sentences, plain English, no hype, and do not invent facts.\n\n${JSON.stringify(body.reviews ?? [])}`
      : `You are a thoughtful people manager helping improve written feedback for ${employeeName}. Based on the scores and rough note below, write one specific, warm, actionable feedback paragraph in plain English. Mention the observed strength, the impact, and one next step. Do not mention AI or scores.\n\nScores: ${JSON.stringify(body.scores ?? {})}\nRough note: ${body.comment ?? ""}`;

    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.45, maxOutputTokens: 180 },
      }),
    });

    if (!response.ok) {
      return json({
        mode: "fallback",
        suggestion: "Lead with a specific example, explain the impact on the team or customer, and end with one clear next step for the month ahead.",
      });
    }

    const result = await response.json() as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    const suggestion = result.candidates?.[0]?.content?.parts?.[0]?.text?.trim();

    if (!suggestion) {
      return json({ error: "The coach returned an empty response." }, 502);
    }

    return json({ mode: "ai", suggestion });
  } catch {
    return json({ error: "The coaching service is temporarily unavailable." }, 500);
  }
});
