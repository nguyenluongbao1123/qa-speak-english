"use client";

import { useEffect, useRef, useState } from "react";
import { Mic, MicOff, Timer, RotateCcw } from "lucide-react";
import { startVoiceCapture, VoiceSession } from "@/lib/speech";
import { countWords } from "@/lib/offline-grader";

interface VoiceTextareaProps {
  value: string;
  onChange: (next: string) => void;
  placeholder?: string;
  minWords?: number;
  maxWords?: number;
  timerSeconds?: number;
  rows?: number;
}

export function VoiceTextarea({
  value,
  onChange,
  placeholder,
  minWords,
  maxWords,
  timerSeconds,
  rows = 4,
}: VoiceTextareaProps) {
  const [recording, setRecording] = useState(false);
  const [interim, setInterim] = useState("");
  const [micError, setMicError] = useState<string | null>(null);
  const sessionRef = useRef<VoiceSession | null>(null);
  const valueRef = useRef(value);
  valueRef.current = value;

  // Optional speaking countdown timer (e.g. 60s stand-up / 90s pitch)
  const [secondsLeft, setSecondsLeft] = useState(timerSeconds ?? 0);
  const [timerRunning, setTimerRunning] = useState(false);

  useEffect(() => {
    if (!timerRunning || !timerSeconds) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning, timerSeconds]);

  useEffect(() => {
    return () => {
      sessionRef.current?.stop();
    };
  }, []);

  const toggleMic = () => {
    setMicError(null);
    if (recording) {
      sessionRef.current?.stop();
      sessionRef.current = null;
      setRecording(false);
      setInterim("");
      return;
    }

    const session = startVoiceCapture({
      onTranscript: (finalChunk, interimText) => {
        if (finalChunk) {
          const cur = valueRef.current.trim();
          onChange(cur ? `${cur} ${finalChunk}` : finalChunk);
        }
        setInterim(interimText);
      },
      onError: (msg) => {
        setMicError(msg);
        setRecording(false);
      },
      onEnd: () => {
        setRecording(false);
        setInterim("");
      },
    });

    if (session) {
      sessionRef.current = session;
      setRecording(true);
      if (timerSeconds && !timerRunning) {
        if (secondsLeft === 0) setSecondsLeft(timerSeconds);
        setTimerRunning(true);
      }
    }
  };

  const words = countWords(value);
  const overMax = Boolean(maxWords && words > maxWords);
  const metMin = Boolean(!minWords || words >= minWords);

  return (
    <div className="space-y-2">
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        rows={rows}
        className="w-full rounded-2xl border p-3.5 text-[15px] leading-relaxed outline-none transition-colors focus:border-emerald-500"
        style={{
          backgroundColor: "var(--bg-surface-2)",
          borderColor: overMax
            ? "var(--accent-rose)"
            : recording
              ? "var(--accent-emerald)"
              : "var(--border-subtle)",
          color: "var(--text-primary)",
        }}
      />

      {interim && (
        <div
          className="rounded-xl border border-dashed px-3 py-2 text-xs italic"
          style={{
            borderColor: "var(--accent-emerald)",
            color: "var(--text-secondary)",
          }}
        >
          Đang nghe: &ldquo;{interim}&rdquo;
        </div>
      )}

      {micError && (
        <p className="text-xs text-rose-400">{micError}</p>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleMic}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-all active:scale-95"
            style={{
              backgroundColor: recording
                ? "rgba(244, 63, 94, 0.18)"
                : "rgba(16, 185, 129, 0.14)",
              borderColor: recording
                ? "var(--accent-rose)"
                : "rgba(16, 185, 129, 0.35)",
              color: recording ? "#fb7185" : "var(--accent-emerald)",
            }}
          >
            {recording ? (
              <>
                <MicOff className="h-4 w-4 animate-pulse" />
                <span>Dừng Mic</span>
              </>
            ) : (
              <>
                <Mic className="h-4 w-4" />
                <span>Nói tiếng Anh (Mic)</span>
              </>
            )}
          </button>

          {timerSeconds ? (
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => {
                  if (secondsLeft === 0) setSecondsLeft(timerSeconds);
                  setTimerRunning((r) => !r);
                }}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border px-3 py-2 font-mono text-xs font-semibold"
                style={{
                  backgroundColor: "var(--bg-surface-2)",
                  borderColor:
                    secondsLeft <= 10 && timerRunning
                      ? "var(--accent-amber)"
                      : "var(--border-subtle)",
                  color:
                    secondsLeft === 0
                      ? "var(--accent-rose)"
                      : "var(--text-primary)",
                }}
              >
                <Timer className="h-3.5 w-3.5" />
                <span>
                  {String(Math.floor(secondsLeft / 60)).padStart(2, "0")}:
                  {String(secondsLeft % 60).padStart(2, "0")}
                </span>
              </button>
              <button
                type="button"
                aria-label="Reset đồng hồ"
                onClick={() => {
                  setTimerRunning(false);
                  setSecondsLeft(timerSeconds);
                }}
                className="flex h-11 w-10 items-center justify-center rounded-xl border"
                style={{
                  backgroundColor: "var(--bg-surface-2)",
                  borderColor: "var(--border-subtle)",
                  color: "var(--text-muted)",
                }}
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : null}
        </div>

        <div
          className="font-mono text-xs font-semibold"
          style={{
            color: overMax
              ? "var(--accent-rose)"
              : metMin && words > 0
                ? "var(--accent-emerald)"
                : "var(--text-muted)",
          }}
        >
          {words} từ
          {maxWords ? ` / tối đa ${maxWords}` : minWords ? ` (gợi ý ≥ ${minWords})` : ""}
        </div>
      </div>
    </div>
  );
}
