/**
 * components/MicrophoneButton.tsx
 * Large animated microphone CTA button.
 */

'use client';

import type { RecordingState } from '@/app/utils/useSpeechRecognition';

interface MicrophoneButtonProps {
  state: RecordingState;
  onStart: () => void;
  onStop: () => void;
  disabled?: boolean;
}

export function MicrophoneButton({
  state,
  onStart,
  onStop,
  disabled = false,
}: MicrophoneButtonProps) {
  const isRecording = state === 'recording';
  const isProcessing = state === 'processing';

  const handleClick = () => {
    if (disabled || isProcessing) return;
    if (isRecording) {
      onStop();
    } else {
      onStart();
    }
  };

  return (
    <div className="relative flex items-center justify-center">
      {/* Outer pulse ring — only when recording */}
      {isRecording && (
        <>
          <span className="absolute inline-flex h-40 w-40 rounded-full bg-amber-400/10 animate-ping" />
          <span
            className="absolute inline-flex h-52 w-52 rounded-full bg-amber-400/5 animate-ping"
            style={{ animationDelay: '0.3s' }}
          />
        </>
      )}

      {/* Main button */}
      <button
        onClick={handleClick}
        disabled={disabled || isProcessing}
        aria-label={isRecording ? 'Stop recording' : 'Start recording'}
        className={`
          relative z-10 flex flex-col items-center justify-center
          w-36 h-36 rounded-full border-2 transition-all duration-300
          focus:outline-none focus-visible:ring-4 focus-visible:ring-amber-400/50
          ${
            isProcessing
              ? 'border-stone-600 bg-stone-800 cursor-not-allowed opacity-50'
              : isRecording
              ? 'border-amber-400 bg-amber-400/10 hover:bg-amber-400/20 shadow-lg shadow-amber-400/20 cursor-pointer'
              : 'border-stone-600 bg-stone-900 hover:border-amber-400/60 hover:bg-stone-800 hover:shadow-lg hover:shadow-amber-400/10 cursor-pointer'
          }
        `}
      >
        {/* Mic icon or stop icon */}
        {isProcessing ? (
          /* Spinner */
          <svg
            className="w-10 h-10 animate-spin text-stone-400"
            fill="none"
            viewBox="0 0 24 24"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="2"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
            />
          </svg>
        ) : isRecording ? (
          /* Stop square */
          <div className="w-10 h-10 flex items-center justify-center">
            <div className="w-7 h-7 rounded bg-amber-400" />
          </div>
        ) : (
          /* Microphone SVG */
          <svg
            className="w-12 h-12 text-stone-300"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <rect x="9" y="2" width="6" height="11" rx="3" />
            <path d="M5 10a7 7 0 0014 0" />
            <line x1="12" y1="19" x2="12" y2="22" />
            <line x1="9" y1="22" x2="15" y2="22" />
          </svg>
        )}

        {/* Label below icon */}
        <span
          className={`mt-2 text-xs font-semibold tracking-widest uppercase ${
            isRecording ? 'text-amber-400' : 'text-stone-400'
          }`}
        >
          {isProcessing ? 'Analyzing…' : isRecording ? 'Stop' : 'Speak'}
        </span>
      </button>
    </div>
  );
}
