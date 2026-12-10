
// Provider-agnostic Gemini AI integration
export async function generate(system, user) {
  const key = process.env.GEMINI_API_KEY?.trim();

  if (!key) {
    console.error("[FlowDesk AI] ERROR: GEMINI_API_KEY is missing.");
    return null;
  }

  const model = process.env.GEMINI_MODEL || "gemini-2.0-flash";

  try {
    console.log(`[FlowDesk AI] Sending request to model: ${model}`);

    const r = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": key
        },
        body: JSON.stringify({
          systemInstruction: {
            parts: [{ text: system }]
          },
          contents: [
            {
              role: "user",
              parts: [{ text: user }]
            }
          ],
          generationConfig: {
            maxOutputTokens: 600,
            temperature: 0.3
          }
        }),
        signal: AbortSignal.timeout(12000)
      }
    );

    // Log API errors instead of silently hiding them
    if (!r.ok) {
      const errorText = await r.text();

      let errorMessage = errorText;

      try {
        const parsed = JSON.parse(errorText);
        errorMessage = parsed.error?.message || errorText;
      } catch {}

      console.error("[FlowDesk AI] API ERROR:", {
        status: r.status,
        statusText: r.statusText,
        message: errorMessage
      });

      return null;
    }

    const j = await r.json();

    // Check whether Gemini returned a usable response
    const answer = j.candidates?.[0]?.content?.parts
      ?.map((p) => p.text || "")
      .join("");

    if (!answer) {
      console.error("[FlowDesk AI] Empty response:", {
        finishReason: j.candidates?.[0]?.finishReason,
        blockReason: j.promptFeedback?.blockReason
      });

      return null;
    }

    console.log("[FlowDesk AI] Response generated successfully.");

    return answer;

  } catch (error) {
    console.error("[FlowDesk AI] REQUEST FAILED:", {
      name: error.name,
      message: error.message
    });

    return null;
  }
}

export const SAFETY =
  "You are FlowDesk's assistant. Give general information only. Never diagnose, never prescribe medicines, never recommend treatment. Encourage consulting a qualified healthcare professional. If the user describes an emergency, tell them to contact local emergency services immediately. Keep answers under 120 words.";

// Strip obvious personal identifiers before text leaves our server.
export const redact = (s) =>
  s.replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, "[email]")
   .replace(/\+?\d[\d\s-]{7,}\d/g, "[number]")
   .slice(0, 500);
