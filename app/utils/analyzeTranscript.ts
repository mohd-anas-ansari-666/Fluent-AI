/**
 * app/utils/analyzeTranscript.ts
 * Client-side helper to call the /api/analyze endpoint.
 */

import type { FeedbackResult } from '@/app/lib/gemini';

interface AnalyzeResponse {
  success: boolean;
  transcript: string;
  feedback: FeedbackResult;
  analyzed_at: string;
}

/**
 * Sends a transcript to the server for Gemini analysis.
 * Throws a descriptive error on failure.
 */
export async function analyzeTranscript(
  transcript: string
): Promise<AnalyzeResponse> {
  const response = await fetch('/api/analyze', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ transcript }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error ?? `Server error: ${response.status}`);
  }

  return data as AnalyzeResponse;
}
