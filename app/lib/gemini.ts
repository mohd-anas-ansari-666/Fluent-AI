/**
 * lib/gemini.ts
 * Gemini AI client and prompt builder for English analysis.
 */

import { GoogleGenerativeAI } from '@google/generative-ai';

// ─── Types ─────────────────────────────────────────────────────────────────

export interface GrammarMistake {
  original: string;
  corrected: string;
}

export interface FeedbackResult {
  grammar_mistakes: GrammarMistake[];
  vocabulary_suggestions: string[];
  fluency_score: number;      // 0–10
  confidence_score: number;   // 0–10
  overall_feedback: string;
}

// ─── Gemini Client ──────────────────────────────────────────────────────────

/**
 * Returns a singleton Gemini client, throwing clearly if the API key is missing.
 */
function getGeminiClient(): GoogleGenerativeAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error(
      'GEMINI_API_KEY is not set. Add it to your .env.local file.'
    );
  }
  return new GoogleGenerativeAI(apiKey);
}

// ─── Prompt Builder ─────────────────────────────────────────────────────────

/**
 * Builds the coaching prompt sent to Gemini.
 */
function buildPrompt(transcript: string): string {
  return `You are an English speaking coach.
Analyze the following spoken English transcript from a learner.

Transcript: ${transcript}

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

Rules:
- fluency_score and confidence_score must be integers between 0 and 10.
- grammar_mistakes must be an array (can be empty if there are none).
- vocabulary_suggestions must be an array of short tip strings.
- overall_feedback must be a single encouraging paragraph.
- Only return JSON. No markdown, no extra text.`;
}

// ─── Main Analysis Function ─────────────────────────────────────────────────

/**
 * Sends a transcript to Gemini and returns structured English feedback.
 * @param transcript - The spoken English text to analyze.
 */
export async function analyzeTranscript(
  transcript: string
): Promise<FeedbackResult> {
  if (!transcript || transcript.trim().length === 0) {
    throw new Error('Transcript cannot be empty.');
  }

  const genAI = getGeminiClient();

  // Use gemini-1.5-flash for speed and cost efficiency in an MVP
  const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

  const prompt = buildPrompt(transcript.trim());

  const result = await model.generateContent(prompt);
  const responseText = result.response.text();

  // Strip any accidental markdown code fences Gemini might include
  const cleaned = responseText
    .replace(/```json/gi, '')
    .replace(/```/g, '')
    .trim();

  let parsed: FeedbackResult;
  try {
    parsed = JSON.parse(cleaned);
  } catch {
    throw new Error(
      `Gemini returned invalid JSON. Raw response: ${responseText.slice(0, 200)}`
    );
  }

  // Clamp scores to valid range just in case the model goes rogue
  parsed.fluency_score = Math.min(10, Math.max(0, Number(parsed.fluency_score) || 0));
  parsed.confidence_score = Math.min(10, Math.max(0, Number(parsed.confidence_score) || 0));

  // Ensure arrays are always arrays
  if (!Array.isArray(parsed.grammar_mistakes)) parsed.grammar_mistakes = [];
  if (!Array.isArray(parsed.vocabulary_suggestions)) parsed.vocabulary_suggestions = [];

  return parsed;
}
