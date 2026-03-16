# 🎙️ Fluent AI — English Speaking Coach

A production-grade MVP web application where users can practice speaking English and receive structured AI-powered feedback using Google Gemini.

---

## 📸 Features

- 🎤 **Voice Recording** — Uses the browser's Web Speech API (MediaRecorder-compatible)
- 📝 **Live Transcription** — Real-time speech-to-text as you speak
- 🤖 **Gemini AI Analysis** — Deep language feedback via Google Gemini 1.5 Flash
- ✅ **Grammar Corrections** — Side-by-side original vs corrected sentences
- 💡 **Vocabulary Tips** — Actionable word-choice improvements
- 📊 **Fluency Score** — 0–10 with animated progress bar
- 💪 **Confidence Score** — 0–10 with animated progress bar
- 🌟 **Overall Feedback** — Encouraging paragraph summary

---

## 🏗️ Project Structure

```
fluent-ai/
├── app/
│   ├── api/
│   │   └── analyze/
│   │       └── route.ts          # POST /api/analyze — Gemini integration
│   ├── components/
│   │   ├── FeedbackCard.tsx      # Full AI feedback display
│   │   ├── MicrophoneButton.tsx  # Animated mic CTA
│   │   ├── ScoreBar.tsx          # Animated score bar
│   │   ├── TranscriptCard.tsx    # Live + final transcript display
│   │   └── WaveformAnimation.tsx # Recording waveform bars
│   ├── lib/
│   │   └── gemini.ts             # Gemini client + prompt builder
│   ├── utils/
│   │   ├── analyzeTranscript.ts  # Client-side API call helper
│   │   └── useSpeechRecognition.ts # Custom hook: Web Speech API
│   ├── globals.css               # Tailwind + custom CSS
│   ├── layout.tsx                # Root layout + metadata
│   └── page.tsx                  # Main app page
├── public/                       # Static assets
├── .env.example                  # Environment variable template
├── .env.local                    # ← Your actual secrets (git-ignored)
├── next.config.js
├── tailwind.config.js
├── tsconfig.json
└── package.json
```

---

## ⚡ Quick Start

### 1. Clone or download the project

```bash
git clone https://github.com/your-username/fluent-ai.git
cd fluent-ai
```

### 2. Install dependencies

```bash
npm install
# or
yarn install
# or
pnpm install
```

### 3. Set up environment variables

```bash
cp .env.example .env.local
```

Open `.env.local` and add your Gemini API key:

```env
GEMINI_API_KEY=your_actual_gemini_api_key_here
```

> **Get a free Gemini API key at:** https://aistudio.google.com/app/apikey

### 4. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in **Google Chrome** or **Microsoft Edge**.

> ⚠️ **Important:** The Web Speech API requires Chrome or Edge. Firefox and Safari have limited/no support.

---

## 🔑 Environment Variables

| Variable | Required | Description |
|---|---|---|
| `GEMINI_API_KEY` | ✅ Yes | Google Gemini API key |
| `NEXT_PUBLIC_APP_URL` | Optional | Base URL for the app (default: `http://localhost:3000`) |

### Example `.env.local`

```env
GEMINI_API_KEY=AIzaSyXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

---

## 🤖 Gemini Integration

The backend (`app/api/analyze/route.ts`) sends this prompt to `gemini-1.5-flash`:

```
You are an English speaking coach.
Analyze the following spoken English transcript from a learner.

Transcript: {transcript}

Return JSON in the following format:
{
  "grammar_mistakes": [
    { "original": "...", "corrected": "..." }
  ],
  "vocabulary_suggestions": ["..."],
  "fluency_score": 0-10,
  "confidence_score": 0-10,
  "overall_feedback": "..."
}

Only return JSON.
```

---

## 📡 API Reference

### `POST /api/analyze`

Analyzes a spoken English transcript using Gemini AI.

**Request Body:**
```json
{
  "transcript": "I goes to the store yesterday and buyed some milk."
}
```

**Success Response (200):**
```json
{
  "success": true,
  "transcript": "I goes to the store yesterday and buyed some milk.",
  "feedback": {
    "grammar_mistakes": [
      {
        "original": "I goes to the store",
        "corrected": "I went to the store"
      },
      {
        "original": "buyed some milk",
        "corrected": "bought some milk"
      }
    ],
    "vocabulary_suggestions": [
      "Instead of 'goes', use the past tense 'went' for past actions.",
      "The past tense of 'buy' is 'bought', not 'buyed' — it's an irregular verb."
    ],
    "fluency_score": 6,
    "confidence_score": 7,
    "overall_feedback": "Great effort! You're communicating ideas clearly. Focus on irregular past tense verbs like 'went' and 'bought' — they'll make a big difference to your natural flow."
  },
  "analyzed_at": "2025-01-15T10:30:00.000Z"
}
```

**Error Response (400/422/500):**
```json
{
  "error": "Transcript is too short to analyze. Please speak more."
}
```

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 14 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS |
| AI | Google Gemini 1.5 Flash |
| Speech-to-Text | Web Speech API (browser-native) |
| Fonts | Playfair Display + DM Sans |

---

## 🚀 Production Deployment

### Deploy to Vercel (Recommended)

```bash
npm install -g vercel
vercel
```

Set your environment variables in the Vercel dashboard:
- `GEMINI_API_KEY` → your Gemini API key

### Deploy to other platforms

```bash
npm run build
npm run start
```

---

## 🔒 Security Notes

- `GEMINI_API_KEY` is server-side only — never exposed to the browser
- Transcript length is validated (max 5000 chars) on the API route
- All API errors are sanitized before reaching the client

---

## 🐛 Troubleshooting

| Problem | Solution |
|---|---|
| "Microphone permission denied" | Click the lock icon in your browser's address bar and allow microphone access |
| "Speech recognition not supported" | Use Google Chrome or Microsoft Edge |
| "GEMINI_API_KEY is not set" | Check your `.env.local` file — make sure the key is correct and the file is in the root directory |
| No transcript appearing | Speak louder and closer to your microphone; check that your mic is selected as the default input device |
| Gemini returns invalid JSON | This is rare — try re-analyzing. The prompt enforces JSON-only output |

---

## 📄 License

MIT — feel free to use this as a foundation for your own projects.
