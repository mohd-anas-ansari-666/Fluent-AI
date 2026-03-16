/**
 * app/api/analyze/route.ts
 * POST endpoint — receives a transcript and returns Gemini AI feedback.
 */

import { NextRequest, NextResponse } from 'next/server';
import { analyzeTranscript } from '@/app/lib/gemini';

// ─── Request / Response Types ───────────────────────────────────────────────

interface AnalyzeRequestBody {
  transcript: string;
}

// ─── POST Handler ───────────────────────────────────────────────────────────

export async function POST(request: NextRequest) {
  try {
    // 1. Parse and validate request body
    let body: AnalyzeRequestBody;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { error: 'Invalid JSON in request body.' },
        { status: 400 }
      );
    }

    const { transcript } = body;

    if (!transcript || typeof transcript !== 'string') {
      return NextResponse.json(
        { error: 'Missing or invalid `transcript` field in request body.' },
        { status: 400 }
      );
    }

    if (transcript.trim().length < 3) {
      return NextResponse.json(
        { error: 'Transcript is too short to analyze. Please speak more.' },
        { status: 422 }
      );
    }

    if (transcript.length > 5000) {
      return NextResponse.json(
        { error: 'Transcript exceeds maximum length of 5000 characters.' },
        { status: 422 }
      );
    }

    // 2. Call Gemini for analysis
    const feedback = await analyzeTranscript(transcript);

    // 3. Return structured feedback
    return NextResponse.json(
      {
        success: true,
        transcript: transcript.trim(),
        feedback,
        analyzed_at: new Date().toISOString(),
      },
      { status: 200 }
    );
  } catch (error: unknown) {
    // Log server-side for debugging
    console.error('[/api/analyze] Error:', error);

    const message =
      error instanceof Error ? error.message : 'An unexpected error occurred.';

    // Don't leak internal details about the API key to the client
    const safeMessage = message.includes('GEMINI_API_KEY')
      ? 'Server configuration error. Please check the API key.'
      : message;

    return NextResponse.json(
      { error: safeMessage },
      { status: 500 }
    );
  }
}

// Return 405 for non-POST methods
export async function GET() {
  return NextResponse.json(
    { error: 'Method Not Allowed. Use POST.' },
    { status: 405 }
  );
}
