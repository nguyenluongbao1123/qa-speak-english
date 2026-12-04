"use client";

import { useState } from "react";
import { Volume2, Square } from "lucide-react";
import { speakEnglish, stopSpeaking } from "@/lib/speech";
import { useApp } from "@/context/AppContext";

interface SpeakButtonProps {
  text: string;
  label?: string;
  compact?: boolean;
  rateOverride?: number;
}

export function SpeakButton({
  text,
  label = "Nghe mẫu",
  compact = false,
  rateOverride,
}: SpeakButtonProps) {
  const { settings } = useApp();
  const [speaking, setSpeaking] = useState(false);

  const handleToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (speaking) {
      stopSpeaking();
      setSpeaking(false);
      return;
    }
    setSpeaking(true);
    speakEnglish(text, rateOverride ?? settings.speechRate, () => {
      setSpeaking(false);
    });
  };

  if (compact) {
    return (
      <button
        type="button"
        onClick={handleToggle}
        aria-label={speaking ? "Dừng phát âm" : label}
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border transition-all active:scale-95"
        style={{
          borderColor: speaking
            ? "var(--accent-emerald)"
            : "var(--border-subtle)",
          backgroundColor: speaking
            ? "rgba(16, 185, 129, 0.16)"
            : "var(--bg-surface-2)",
          color: speaking ? "var(--accent-emerald)" : "var(--text-primary)",
        }}
      >
        {speaking ? (
          <Square className="h-4 w-4 fill-current" />
        ) : (
          <Volume2 className="h-4 w-4" />
        )}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleToggle}
      className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-all active:scale-95"
      style={{
        borderColor: speaking
          ? "var(--accent-emerald)"
          : "var(--border-subtle)",
        backgroundColor: speaking
          ? "rgba(16, 185, 129, 0.16)"
          : "var(--bg-surface-2)",
        color: speaking ? "var(--accent-emerald)" : "var(--text-primary)",
      }}
    >
      {speaking ? (
        <>
          <Square className="h-3.5 w-3.5 fill-current" />
          <span>Đang đọc...</span>
        </>
      ) : (
        <>
          <Volume2 className="h-4 w-4" />
          <span>{label}</span>
        </>
      )}
    </button>
  );
}
