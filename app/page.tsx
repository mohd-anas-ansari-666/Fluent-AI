/**
 * app/page.tsx
 * Main Fluent AI page — voice recording, transcription, and AI feedback.
 */

'use client';

import { useState, useCallback } from 'react';
import { MicrophoneButton } from './components/MicrophoneButton';
import { TranscriptCard } from './components/TranscriptCard';
import { FeedbackCard } from './components/FeedbackCard';
import { WaveformAnimation } from './components/WaveformAnimation';
import { useSpeechRecognition } from './utils/useSpeechRecognition';
import { analyzeTranscript } from './utils/analyzeTranscript';
import type { FeedbackResult } from './lib/gemini';

// ─── Component ───────────────────────────────────────────────────────────────

export default function Home() {
  // ── State ──────────────────────────────────────────────────────────────
  const [feedback, setFeedback] = useState<FeedbackResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  // ── Speech recognition hook ─────────────────────────────────────────────
  const {
    isSupported,
    recordingState,
    transcript,
    interimTranscript,
    error: speechError,
    startRecording,
    stopRecording,
    resetTranscript,
  } = useSpeechRecognition();

  // ── Handle stop + analyze ────────────────────────────────────────────────
  const handleStopAndAnalyze = useCallback(async () => {
    stopRecording();

    // Wait a tick so the final transcript state can update from the recognition events
    await new Promise((r) => setTimeout(r, 300));

    if (!transcript || transcript.trim().length < 3) {
      setApiError('No speech detected. Please try recording again.');
      return;
    }

    setIsAnalyzing(true);
    setApiError(null);
    setFeedback(null);

    try {
      const result = await analyzeTranscript(transcript);
      setFeedback(result.feedback);
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'Failed to analyze transcript.';
      setApiError(message);
    } finally {
      setIsAnalyzing(false);
    }
  }, [stopRecording, transcript]);

  // ── Handle new recording ─────────────────────────────────────────────────
  const handleReset = useCallback(() => {
    resetTranscript();
    setFeedback(null);
    setApiError(null);
  }, [resetTranscript]);

  // ── Derived state ────────────────────────────────────────────────────────
  const isRecording = recordingState === 'recording';
  const isBusy = isAnalyzing || recordingState === 'processing';
  const showFeedback = feedback !== null || isAnalyzing;
  const error = speechError || apiError;

  // ─── Render ─────────────────────────────────────────────────────────────
  return (
    <main className="min-h-screen bg-[#0a0a08] text-stone-200 flex flex-col">
      {/* ── Ambient background orbs ─────────────────────────────────────── */}
      <div aria-hidden className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -left-40 w-96 h-96 rounded-full bg-amber-500/5 blur-3xl" />
        <div className="absolute -bottom-40 -right-40 w-96 h-96 rounded-full bg-amber-500/4 blur-3xl" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-stone-800/20 blur-3xl" />
      </div>

      {/* ── Content ─────────────────────────────────────────────────────── */}
      <div className="relative z-10 flex flex-col items-center px-4 py-16 sm:py-24 max-w-3xl mx-auto w-full">

        {/* ── Header ──────────────────────────────────────────────────── */}
        <header className="text-center mb-16 space-y-4">
          {/* Eyebrow */}
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-amber-400/20 bg-amber-400/5 text-amber-400 text-xs font-semibold tracking-widest uppercase">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
            AI English Coach
          </div>

          {/* Title */}
          <h1 className="font-display text-5xl sm:text-6xl font-bold text-stone-100 leading-tight">
            Fluent{' '}
            <span className="relative">
              <span className="text-amber-400">AI</span>
              <span
                aria-hidden
                className="absolute -inset-1 bg-amber-400/10 blur-lg rounded-lg"
              />
            </span>
          </h1>

          {/* Subtitle */}
          <p className="text-stone-400 text-base max-w-md mx-auto leading-relaxed">
            Speak freely. Our AI listens, transcribes, and gives you
            detailed feedback to sharpen your English.
          </p>
        </header>

        {/* ── Unsupported browser warning ──────────────────────────── */}
        {!isSupported && (
          <div className="w-full mb-8 rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 text-center">
            <p className="text-rose-300 text-sm">
              ⚠️ Your browser does not support the Web Speech API. Please use
              Google Chrome or Microsoft Edge for the best experience.
            </p>
          </div>
        )}

        {/* ── Mic Section ─────────────────────────────────────────────── */}
        <section className="w-full flex flex-col items-center gap-8 mb-10">
          {/* Waveform */}
          <WaveformAnimation isActive={isRecording} />

          {/* Microphone Button */}
          <MicrophoneButton
            state={recordingState}
            onStart={startRecording}
            onStop={handleStopAndAnalyze}
            disabled={!isSupported || isBusy}
          />

          {/* Status text */}
          <div className="h-6 flex items-center">
            {isRecording && (
              <p className="text-amber-400 text-sm font-medium animate-pulse">
                Recording… click stop when you&apos;re done.
              </p>
            )}
            {isAnalyzing && (
              <p className="text-stone-400 text-sm">
                Sending to Gemini for analysis…
              </p>
            )}
            {!isRecording && !isAnalyzing && !transcript && isSupported && (
              <p className="text-stone-600 text-sm">
                Click the microphone to start speaking.
              </p>
            )}
          </div>

          {/* Error message */}
          {error && (
            <div className="w-full rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3">
              <p className="text-rose-300 text-sm text-center">{error}</p>
            </div>
          )}
        </section>

        {/* ── Transcript Card ─────────────────────────────────────────── */}
        {(transcript || interimTranscript || isRecording) && (
          <section className="w-full mb-6 space-y-3">
            <TranscriptCard
              transcript={transcript}
              interimTranscript={interimTranscript}
              isRecording={isRecording}
            />

            {/* Analyze / Reset buttons */}
            {transcript && !isRecording && (
              <div className="flex gap-3 justify-end">
                {/* Re-analyze */}
                {!isAnalyzing && (
                  <button
                    onClick={async () => {
                      setIsAnalyzing(true);
                      setApiError(null);
                      setFeedback(null);
                      try {
                        const result = await analyzeTranscript(transcript);
                        setFeedback(result.feedback);
                      } catch (err: unknown) {
                        setApiError(
                          err instanceof Error
                            ? err.message
                            : 'Analysis failed.'
                        );
                      } finally {
                        setIsAnalyzing(false);
                      }
                    }}
                    className="px-4 py-2 text-xs font-semibold uppercase tracking-widest rounded-lg border border-amber-400/30 text-amber-400 hover:bg-amber-400/10 transition-colors"
                  >
                    Re-analyze
                  </button>
                )}

                {/* Try again */}
                <button
                  onClick={handleReset}
                  disabled={isBusy}
                  className="px-4 py-2 text-xs font-semibold uppercase tracking-widest rounded-lg border border-stone-700 text-stone-400 hover:border-stone-600 hover:text-stone-300 transition-colors disabled:opacity-40"
                >
                  Try Again
                </button>
              </div>
            )}
          </section>
        )}

        {/* ── Feedback Card ────────────────────────────────────────────── */}
        {showFeedback && (
          <section className="w-full mb-12">
            <FeedbackCard
              feedback={feedback!}
              isLoading={isAnalyzing && !feedback}
            />
          </section>
        )}

        {/* ── How It Works ─────────────────────────────────────────────── */}
        {!showFeedback && !transcript && !isRecording && (
          <section className="w-full mt-8">
            <h2 className="text-xs font-bold tracking-widest uppercase text-stone-600 text-center mb-6">
              How it works
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {steps.map((step, i) => (
                <div
                  key={i}
                  className="rounded-2xl border border-stone-800 bg-stone-900/40 p-5 space-y-3"
                >
                  <div className="w-8 h-8 rounded-full bg-amber-400/10 border border-amber-400/20 flex items-center justify-center text-amber-400 text-xs font-bold">
                    {i + 1}
                  </div>
                  <h3 className="text-sm font-semibold text-stone-300">
                    {step.title}
                  </h3>
                  <p className="text-xs text-stone-500 leading-relaxed">
                    {step.description}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>

      {/* ── Footer ──────────────────────────────────────────────────────── */}
      <footer className="relative z-10 mt-auto py-8 text-center">
        <p className="text-stone-700 text-xs">
          Powered by{' '}
          <span className="text-stone-600">Google Gemini</span>
          {' · '}
          <span className="text-stone-600">Web Speech API</span>
        </p>
      </footer>
    </main>
  );
}

// ─── Static data ─────────────────────────────────────────────────────────────

const steps = [
  {
    title: 'Record Your Voice',
    description:
      'Click the microphone and speak naturally in English for at least 10–30 seconds.',
  },
  {
    title: 'Get Transcribed',
    description:
      'The Web Speech API converts your speech to text in real time, right in the browser.',
  },
  {
    title: 'Receive AI Feedback',
    description:
      'Gemini analyzes your grammar, vocabulary, fluency, and confidence — instantly.',
  },
];
