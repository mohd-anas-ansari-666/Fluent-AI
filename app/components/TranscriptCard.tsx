/**
 * components/TranscriptCard.tsx
 * Displays the live and final transcript from speech recognition.
 */

'use client';

interface TranscriptCardProps {
  transcript: string;
  interimTranscript: string;
  isRecording: boolean;
}

export function TranscriptCard({
  transcript,
  interimTranscript,
  isRecording,
}: TranscriptCardProps) {
  const hasContent = transcript || interimTranscript;

  return (
    <div className="w-full rounded-2xl border border-stone-700/50 bg-stone-900/60 backdrop-blur-sm overflow-hidden">
      {/* Header */}
      <div className="flex items-center gap-2 px-5 py-3 border-b border-stone-700/50 bg-stone-800/40">
        <div
          className={`w-2 h-2 rounded-full transition-colors duration-300 ${
            isRecording ? 'bg-amber-400 animate-pulse' : 'bg-stone-600'
          }`}
        />
        <span className="text-xs font-semibold tracking-widest uppercase text-stone-400">
          {isRecording ? 'Listening…' : 'Transcript'}
        </span>
      </div>

      {/* Body */}
      <div className="p-5 min-h-[100px] flex items-start">
        {hasContent ? (
          <p className="text-base leading-relaxed text-stone-200 font-body">
            {/* Final (confirmed) transcript */}
            <span>{transcript}</span>
            {/* Interim (unconfirmed, slightly dimmer) */}
            {interimTranscript && (
              <span className="text-stone-500 italic">
                {transcript ? ' ' : ''}
                {interimTranscript}
              </span>
            )}
          </p>
        ) : (
          <p className="text-stone-600 text-sm italic">
            {isRecording
              ? 'Start speaking — your words will appear here…'
              : 'Your transcript will appear here after recording.'}
          </p>
        )}
      </div>

      {/* Character count */}
      {transcript && (
        <div className="px-5 pb-3">
          <span className="text-xs text-stone-600">
            {transcript.split(/\s+/).filter(Boolean).length} words
          </span>
        </div>
      )}
    </div>
  );
}
