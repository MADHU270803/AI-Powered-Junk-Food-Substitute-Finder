# AI Junk Food Substitute Finder

A React + Vite app that uses the Groq API to suggest healthy, realistic swaps for junk food cravings.

## How it works

Type in a craving (chips, soda, pizza, etc.) and the app sends it to an LLM hosted on Groq, which returns a single practical substitute — including why it works and a concrete tip for making the switch.

## Tech stack

- **React + Vite** — frontend
- **Tailwind CSS v4** — styling
- **Groq API** — LLM inference (`openai/gpt-oss-120b`)

## Setup

1. Clone the repo and install dependencies:
```bash
   npm install
```

2. Create a `.env` file in the project root and add your Groq API key:
VITE_GROQ_API_KEY=your_groq_api_key_here

3. Run the dev server:
```bash
   npm run dev
```

4. Open the local URL shown in the terminal (usually `http://localhost:5173`)

## Notes

- The model is configured in `src/App.jsx` (`GROQ_MODEL` constant) — swap it out if Groq deprecates or changes model availability.
- Responses are requested as strict JSON (`response_format: { type: "json_object" }`) to avoid malformed output.