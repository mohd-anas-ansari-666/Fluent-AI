/**
 * components/FeedbackCard.tsx
 * Renders the full Gemini feedback after analysis.
 */

'use client';

import { ScoreBar } from './ScoreBar';
import type { FeedbackResult } from '@/app/lib/gemini';

interface FeedbackCardProps {
  feedback: FeedbackResult;
  isLoading?: boolean;
}

// ─── Skeleton loader ─────────────────────────────────────────────────────────

function Skeleton({ className }: { className?: string }) {
  return (
    <div
      className={`rounded bg-stone-700/40 animate-pulse ${className ?? ''}`}
    />
  );
}

function FeedbackSkeleton() {
  return (
    <div className="space-y-8">
      <div className="space-y-3">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-20 w-full" />
      </div>
      <div className="space-y-3">
        <Skeleton className="h-4 w-32" />
        <Skeleton className="h-16 w-full" />
      </div>
      <div className="space-y-4">
        <Skeleton className="h-4 w-20" />
        <Skeleton className="h-3 w-full" />
        <Skeleton className="h-3 w-full" />
      </div>
      <div className="space-y-4">
        <Skeleton className="h-4 w-20" />
        <Skeleton className="h-3 w-full" />
        <Skeleton className="h-3 w-full" />
      </div>
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export function FeedbackCard({ feedback, isLoading }: FeedbackCardProps) {
  if (isLoading) {
    return (
      <div className="w-full rounded-2xl border border-stone-700/50 bg-stone-900/60 backdrop-blur-sm p-6">
        <div className="flex items-center gap-2 mb-6">
          <div className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
          <span className="text-xs font-semibold tracking-widest uppercase text-stone-400">
            Gemini is analyzing…
          </span>
        </div>
        <FeedbackSkeleton />
      </div>
    );
  }

  const {
    grammar_mistakes,
    vocabulary_suggestions,
    fluency_score,
    confidence_score,
    overall_feedback,
  } = feedback;

  return (
    <div className="w-full rounded-2xl border border-stone-700/50 bg-stone-900/60 backdrop-blur-sm overflow-hidden">
      {/* Card Header */}
      <div className="flex items-center gap-2 px-6 py-4 border-b border-stone-700/50 bg-stone-800/40">
        <div className="w-2 h-2 rounded-full bg-jade-400 bg-emerald-400" />
        <span className="text-xs font-semibold tracking-widest uppercase text-stone-400">
          AI Feedback
        </span>
      </div>

      <div className="p-6 space-y-8">
        {/* ── Scores ─────────────────────────────────────────────── */}
        <section className="space-y-4">
          <h3 className="text-xs font-bold tracking-widest uppercase text-stone-500">
            Scores
          </h3>
          <ScoreBar label="Fluency" score={fluency_score} color="amber" delay={0} />
          <ScoreBar
            label="Confidence"
            score={confidence_score}
            color="jade"
            delay={200}
          />
        </section>

        {/* Divider */}
        <div className="border-t border-stone-800" />

        {/* ── Overall Feedback ────────────────────────────────────── */}
        <section>
          <h3 className="text-xs font-bold tracking-widest uppercase text-stone-500 mb-3">
            Overall Feedback
          </h3>
          <p className="text-stone-300 leading-relaxed text-sm">
            {overall_feedback}
          </p>
        </section>

        {/* Divider */}
        <div className="border-t border-stone-800" />

        {/* ── Grammar Mistakes ─────────────────────────────────────── */}
        <section>
          <h3 className="text-xs font-bold tracking-widest uppercase text-stone-500 mb-3">
            Grammar Corrections{' '}
            <span className="ml-1 text-stone-600 normal-case">
              ({grammar_mistakes.length})
            </span>
          </h3>

          {grammar_mistakes.length === 0 ? (
            <div className="flex items-center gap-2 text-emerald-400 text-sm">
              <svg className="w-4 h-4" viewBox="0 0 20 20" fill="currentColor">
                <path
                  fillRule="evenodd"
                  d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                  clipRule="evenodd"
                />
              </svg>
              No grammar mistakes found. Excellent!
            </div>
          ) : (
            <ul className="space-y-3">
              {grammar_mistakes.map((item, idx) => (
                <li
                  key={idx}
                  className="rounded-xl bg-stone-800/60 border border-stone-700/40 p-4"
                >
                  <div className="flex items-start gap-3">
                    {/* Error (original) */}
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-rose-400 font-semibold mb-1 uppercase tracking-wide">
                        Original
                      </p>
                      <p className="text-stone-300 text-sm line-through decoration-rose-400/60">
                        {item.original}
                      </p>
                    </div>

                    {/* Arrow */}
                    <div className="pt-5 text-stone-600 flex-shrink-0">→</div>

                    {/* Correction */}
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-emerald-400 font-semibold mb-1 uppercase tracking-wide">
                        Corrected
                      </p>
                      <p className="text-emerald-300 text-sm">{item.corrected}</p>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Divider */}
        <div className="border-t border-stone-800" />

        {/* ── Vocabulary Suggestions ───────────────────────────────── */}
        <section>
          <h3 className="text-xs font-bold tracking-widest uppercase text-stone-500 mb-3">
            Vocabulary Tips
          </h3>

          {vocabulary_suggestions.length === 0 ? (
            <p className="text-stone-500 text-sm italic">
              No additional vocabulary suggestions.
            </p>
          ) : (
            <ul className="space-y-2">
              {vocabulary_suggestions.map((tip, idx) => (
                <li key={idx} className="flex items-start gap-2 text-sm">
                  <span className="text-amber-400 mt-0.5 flex-shrink-0">◆</span>
                  <span className="text-stone-300">{tip}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
