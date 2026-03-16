/**
 * components/ScoreBar.tsx
 * Animated score bar with label and numeric display.
 */

'use client';

import { useEffect, useState } from 'react';

interface ScoreBarProps {
  label: string;
  score: number; // 0–10
  color: 'amber' | 'jade' | 'coral';
  delay?: number; // animation delay in ms
}

const colorMap = {
  amber: {
    bar: 'bg-amber-400',
    text: 'text-amber-400',
    glow: 'shadow-amber-400/40',
    bg: 'bg-amber-400/10',
  },
  jade: {
    bar: 'bg-emerald-400',
    text: 'text-emerald-400',
    glow: 'shadow-emerald-400/40',
    bg: 'bg-emerald-400/10',
  },
  coral: {
    bar: 'bg-rose-400',
    text: 'text-rose-400',
    glow: 'shadow-rose-400/40',
    bg: 'bg-rose-400/10',
  },
};

export function ScoreBar({ label, score, color, delay = 0 }: ScoreBarProps) {
  const [width, setWidth] = useState(0);
  const c = colorMap[color];
  const percentage = (score / 10) * 100;

  // Animate bar fill after mount
  useEffect(() => {
    const timer = setTimeout(() => setWidth(percentage), delay + 100);
    return () => clearTimeout(timer);
  }, [percentage, delay]);

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium tracking-wide text-stone-400 uppercase">
          {label}
        </span>
        <span className={`text-2xl font-bold tabular-nums ${c.text}`}>
          {score}
          <span className="text-sm text-stone-500 font-normal">/10</span>
        </span>
      </div>

      {/* Track */}
      <div className="h-2 w-full rounded-full bg-stone-800 overflow-hidden">
        {/* Fill */}
        <div
          className={`h-full rounded-full transition-all duration-1000 ease-out ${c.bar} shadow-lg ${c.glow}`}
          style={{ width: `${width}%` }}
        />
      </div>

      {/* Descriptor */}
      <p className={`text-xs ${c.text} opacity-70`}>
        {getDescriptor(score)}
      </p>
    </div>
  );
}

function getDescriptor(score: number): string {
  if (score >= 9) return 'Exceptional';
  if (score >= 7) return 'Proficient';
  if (score >= 5) return 'Developing';
  if (score >= 3) return 'Beginner';
  return 'Needs Practice';
}
