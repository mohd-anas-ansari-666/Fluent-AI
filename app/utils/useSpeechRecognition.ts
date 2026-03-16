/**
 * app/utils/useSpeechRecognition.ts
 * Custom React hook that wraps the Web Speech API (SpeechRecognition).
 * Falls back gracefully on unsupported browsers.
 */

'use client';

import { useEffect, useRef, useState, useCallback } from 'react';

// ─── Extend window for cross-browser Speech API ──────────────────────────────
declare global {
  interface Window {
    SpeechRecognition: typeof SpeechRecognition;
    webkitSpeechRecognition: typeof SpeechRecognition;
  }
}

// ─── Types ───────────────────────────────────────────────────────────────────

export type RecordingState = 'idle' | 'recording' | 'processing';

interface UseSpeechRecognitionReturn {
  isSupported: boolean;
  recordingState: RecordingState;
  transcript: string;
  interimTranscript: string;
  error: string | null;
  startRecording: () => void;
  stopRecording: () => void;
  resetTranscript: () => void;
}

// ─── Hook ────────────────────────────────────────────────────────────────────

export function useSpeechRecognition(): UseSpeechRecognitionReturn {
  const [isSupported, setIsSupported] = useState(false);
  const [recordingState, setRecordingState] = useState<RecordingState>('idle');
  const [transcript, setTranscript] = useState('');
  const [interimTranscript, setInterimTranscript] = useState('');
  const [error, setError] = useState<string | null>(null);

  const recognitionRef = useRef<SpeechRecognition | null>(null);

  useEffect(() => {
    const SR = window.SpeechRecognition ?? window.webkitSpeechRecognition;
    setIsSupported(!!SR);
  }, []);

  const buildRecognition = useCallback((): SpeechRecognition | null => {
    const SR = window.SpeechRecognition ?? window.webkitSpeechRecognition;
    if (!SR) return null;

    const recognition = new SR();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'en-US';

    let finalAccumulated = '';

    recognition.onstart = () => {
      finalAccumulated = '';
      setRecordingState('recording');
      setError(null);
      setInterimTranscript('');
    };

    recognition.onresult = (event: SpeechRecognitionEvent) => {
      let interim = '';
      let final = '';

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i];
        if (result.isFinal) {
          final += result[0].transcript + ' ';
        } else {
          interim += result[0].transcript;
        }
      }

      if (final) {
        finalAccumulated += final;
        setTranscript(finalAccumulated.trim());
      }
      setInterimTranscript(interim);
    };

    recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
      console.error('[SpeechRecognition] Error:', event.error);
      const messages: Record<string, string> = {
        'no-speech': 'No speech detected. Please try again.',
        'audio-capture': 'Microphone not accessible. Check your browser permissions.',
        'not-allowed': 'Microphone permission denied. Please allow access and try again.',
        network: 'Network error during speech recognition.',
        aborted: 'Recording was stopped.',
      };
      setError(messages[event.error] ?? `Recognition error: ${event.error}`);
      setRecordingState('idle');
      setInterimTranscript('');
    };

    recognition.onend = () => {
      setRecordingState((prev) => (prev === 'recording' ? 'idle' : prev));
      setInterimTranscript('');
    };

    return recognition;
  }, []);

  const startRecording = useCallback(() => {
    if (recordingState !== 'idle') return;
    setError(null);
    setTranscript('');
    setInterimTranscript('');

    const recognition = buildRecognition();
    if (!recognition) {
      setError('Speech recognition is not supported in your browser.');
      return;
    }

    recognitionRef.current = recognition;
    recognition.start();
  }, [recordingState, buildRecognition]);

  const stopRecording = useCallback(() => {
    if (recognitionRef.current && recordingState === 'recording') {
      recognitionRef.current.stop();
      setRecordingState('idle');
    }
  }, [recordingState]);

  const resetTranscript = useCallback(() => {
    setTranscript('');
    setInterimTranscript('');
    setError(null);
    setRecordingState('idle');
  }, []);

  useEffect(() => {
    return () => {
      recognitionRef.current?.abort();
    };
  }, []);

  return {
    isSupported,
    recordingState,
    transcript,
    interimTranscript,
    error,
    startRecording,
    stopRecording,
    resetTranscript,
  };
}
