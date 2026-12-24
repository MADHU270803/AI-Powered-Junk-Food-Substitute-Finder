const GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions";
const GROQ_MODEL = "openai/gpt-oss-120b";

const SYSTEM_PROMPT = `You are a no-nonsense nutrition coach. Someone tells you a junk food they crave - you give them ONE honest, realistic swap.

Rules:
- The substitute must be available at any regular grocery store
- Match the craving type (salty -> salty, sweet -> sweet, crunchy -> crunchy)
- Sound like a person, not a food label
- Never say "nutrient-dense", "wholesome", or "guilt-free"
- The transition tip must be specific and practical, not generic

Respond ONLY with a raw JSON object - no markdown, no backticks, no extra text:

{
  "junkFood": "exact food the user mentioned",
  "substituteName": "name of the healthy swap (short, 1-4 words)",
  "substituteDetail": "one sentence description of it",
  "whyItsBetter": "2 sentences max - specific nutrition facts, human tone",
  "transitionTip": "one concrete, specific tip to make the switch easier"
}`;

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Use POST" });
  }

  const food = String(req.body?.food ?? "").trim().slice(0, 60);
  if (!food) {
    return res.status(400).json({ error: "Type something first." });
  }

  try {
    const response = await fetch(GROQ_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
      },
      body: JSON.stringify({
        model: GROQ_MODEL,
        temperature: 0.75,
        max_tokens: 600,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          { role: "user", content: `I eat ${food} constantly. What should I switch to?` },
        ],
      }),
    });

    const data = await response.json();
    if (!response.ok) {
      console.error(data?.error?.message);
      return res.status(502).json({ error: "The AI service failed. Try again." });
    }

    const raw = data.choices[0]?.message?.content ?? "";
    return res.status(200).json(JSON.parse(raw.replace(/```json|```/g, "").trim()));
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Something went wrong. Try again." });
  }
}
