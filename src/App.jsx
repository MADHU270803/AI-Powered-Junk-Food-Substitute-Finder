import { useState } from "react";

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

async function fetchSubstitute(food) {
  const apiKey = import.meta.env.VITE_GROQ_API_KEY;
  const response = await fetch(GROQ_API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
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

  if (!response.ok) {
    const err = await response.json();
    throw new Error(err?.error?.message || "API request failed");
  }

  const data = await response.json();
  const raw = data.choices[0]?.message?.content?.trim();
  const cleaned = raw.replace(/```json|```/g, "").trim();
  return JSON.parse(cleaned);
}

const QUICK_PICKS = ["Chips", "Soda", "Chocolate", "Icecream", "Burger", "Fries", "Pizza", "Cookies"];

const SYNE = { fontFamily: "'Syne', sans-serif" };

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center h-full select-none px-16 text-center">
      <p className="text-[11rem] font-black leading-none text-white/[0.035] tracking-tighter" style={SYNE}>
        ?
      </p>
      <p className="text-white/25 text-xs tracking-[0.3em] uppercase mt-6">Enter a craving on the left</p>
    </div>
  );
}

function LoadingState({ food }) {
  return (
    <div className="flex flex-col justify-center h-full px-14 py-16">
      <p className="text-xs tracking-[0.25em] uppercase text-white/25 mb-5">Analyzing</p>
      <p className="text-5xl font-black text-white/80 capitalize mb-10 leading-tight" style={SYNE}>
        {food}
      </p>
      <div className="flex items-center gap-3">
        <div className="w-4 h-4 rounded-full bg-emerald-500 animate-bounce" style={{ animationDelay: "0ms" }}></div>
        <div className="w-4 h-4 rounded-full bg-emerald-500 animate-bounce" style={{ animationDelay: "150ms" }}></div>
        <div className="w-4 h-4 rounded-full bg-emerald-500 animate-bounce" style={{ animationDelay: "300ms" }}></div>
      </div>
    </div>
  );
}

function ResultPanel({ result, onReset }) {
  return (
    <div className="flex flex-col h-full animate-reveal">
      <div className="px-10 xl:px-14 pt-10 pb-7 border-b border-white/6">
        <p className="text-[10px] tracking-[0.3em] uppercase text-white/25 mb-2">Instead of</p>
        <p className="text-2xl font-semibold text-white/50 capitalize" style={SYNE}>
          {result.junkFood}
        </p>
      </div>

      <div className="flex-1 px-10 xl:px-14 flex flex-col justify-center py-10">
        <p className="text-[10px] tracking-[0.3em] uppercase text-emerald-500/60 mb-5">Your Swap</p>
        <h2 className="text-6xl xl:text-7xl 2xl:text-8xl font-black leading-[0.88] text-white mb-5" style={SYNE}>
          {result.substituteName}
        </h2>
        <p className="text-white/35 text-base leading-relaxed max-w-md">{result.substituteDetail}</p>
      </div>

      <div className="border-t border-white/6 grid grid-cols-1 md:grid-cols-2 md:divide-x divide-white/6">
        <div className="px-10 xl:px-14 py-7 border-b md:border-b-0 border-white/6">
          <p className="text-[10px] tracking-[0.3em] uppercase text-emerald-500/60 mb-3">Why it works</p>
          <p className="text-white/55 text-sm leading-relaxed">{result.whyItsBetter}</p>
        </div>
        <div className="px-10 xl:px-14 py-7">
          <p className="text-[10px] tracking-[0.3em] uppercase text-emerald-500/60 mb-3">How to switch</p>
          <p className="text-white/55 text-sm leading-relaxed">{result.transitionTip}</p>
        </div>
      </div>

      <div className="px-10 xl:px-14 py-5 border-t border-white/6">
        <button
          onClick={onReset}
          className="text-xs text-white/20 hover:text-white/50 tracking-widest uppercase transition-colors cursor-pointer"
        >
          Try another food
        </button>
      </div>
    </div>
  );
}

export default function App() {
  const [food, setFood] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const handleAnalyze = async () => {
    const trimmed = food.trim();
    if (!trimmed) {
      setError("Type something first.");
      return;
    }
    setError("");
    setResult(null);
    setLoading(true);
    try {
      const data = await fetchSubstitute(trimmed);
      setResult(data);
    } catch (err) {
      setError(err.message || "Something went wrong. Try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setResult(null);
    setFood("");
    setError("");
  };

  const handleQuickPick = (item) => {
    setFood(item);
    setResult(null);
    setError("");
  };

  return (
    <div className="min-h-screen bg-[#060c07] text-white flex flex-col lg:flex-row">
      <aside className="w-full lg:w-96 xl:w-[26rem] shrink-0 bg-[#0b1610] border-r border-white/6 flex flex-col lg:min-h-screen">
        <div className="px-8 pt-10 pb-8">
          <div className="flex items-center gap-2 mb-6">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
            <span className="text-[10px] tracking-[0.3em] uppercase text-white/25">AI-Nutrition</span>
          </div>
          <h1 className="text-[44px] font-black leading-[1.2] tracking-tight" style={SYNE}>
            Swap Junk
            <br />
            <span className="text-emerald-400">Smartly</span>
          </h1>
          <p className="text-white/30 text-sm mt-4 leading-relaxed max-w-[16rem]">
            Tell me what you're craving. I'll find a swap that won't make you miserable.
          </p>
        </div>

        <div className="bg-white/6 mx-8 h-px"></div>

        <div className="px-8 py-8 flex flex-col gap-4">
          <label className="text-[10px] tracking-[0.3em] uppercase text-white/25">What are you craving?</label>
          <input
            type="text"
            value={food}
            onChange={(e) => {
              setFood(e.target.value);
              setError("");
            }}
            onKeyDown={(e) => e.key === "Enter" && handleAnalyze()}
            placeholder="chips, soda, chocolate..."
            className="w-full bg-white/4 border border-white/8 rounded-xl px-4 py-3.5 text-white text-sm placeholder:text-white/20 focus:outline-none focus:border-emerald-500/40 transition-colors"
          />
          {error && <p className="text-red-400 text-xs -mt-1">{error}</p>}
          <button
            className="w-full bg-emerald-500 hover:bg-emerald-400 disabled:opacity-40 disabled:cursor-not-allowed text-black font-bold rounded-xl py-3.5 text-base tracking-wide transition-all active:scale-[0.9] cursor-pointer"
            onClick={handleAnalyze}
            disabled={loading}
          >
            {loading ? "Finding swap..." : "Find My Swap"}
          </button>
        </div>

        <div className="h-px bg-white/6 mx-8"></div>

        <div className="px-8 py-7">
          <p className="text-[10px] tracking-[0.3em] uppercase text-white/20 mb-4">Common Cravings</p>
          <div className="flex flex-wrap gap-2">
            {QUICK_PICKS.map((item) => (
              <button
                key={item}
                onClick={() => handleQuickPick(item)}
                className={`text-xs px-3 py-2 rounded-lg border transition-all cursor-pointer ${
                  food.toLowerCase() === item.toLowerCase()
                    ? "bg-emerald-300 border-emerald-300 text-black"
                    : "border-white/8 text-white/30 hover:text-white/60 hover:border-white/20"
                }`}
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        <div className="px-8 py-6 border-t border-white/6 mt-auto">
          <p className="text-white/15 text-xs tracking-wide">Groq · GPT-OSS 120B · React + Vite</p>
        </div>
      </aside>

      <main className="flex-1 min-h-[60vh] lg:min-h-screen relative overflow-hidden">
        <div className="relative h-full lg:min-h-screen flex flex-col">
          {loading ? (
            <LoadingState food={food} />
          ) : result ? (
            <ResultPanel result={result} onReset={handleReset} />
          ) : (
            <EmptyState />
          )}
        </div>
      </main>
    </div>
  );
}
