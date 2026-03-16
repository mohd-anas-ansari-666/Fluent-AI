/**
 * components/WaveformAnimation.tsx
 * Animated waveform bars shown during recording.
 */

'use client';

interface WaveformAnimationProps {
  isActive: boolean;
}

export function WaveformAnimation({ isActive }: WaveformAnimationProps) {
  const bars = Array.from({ length: 9 }, (_, i) => i);

  return (
    <div className="flex items-center gap-[3px] h-8">
      {bars.map((i) => (
        <div
          key={i}
          className={`w-[3px] rounded-full transition-all duration-300 ${
            isActive ? 'bg-amber-400' : 'bg-stone-700'
          }`}
          style={
            isActive
              ? {
                  animation: `wave 1s ease-in-out infinite`,
                  animationDelay: `${i * 0.08}s`,
                  height: '100%',
                }
              : { height: '4px' }
          }
        />
      ))}

      <style jsx>{`
        @keyframes wave {
          0%, 100% { transform: scaleY(0.3); opacity: 0.6; }
          50% { transform: scaleY(1); opacity: 1; }
        }
      `}</style>
    </div>
  );
}
