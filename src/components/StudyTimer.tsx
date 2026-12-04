"use client";

import { useEffect, useState } from "react";
import { Play, Pause, RotateCcw, CheckCircle2 } from "lucide-react";
import { useApp } from "@/context/AppContext";

export function StudyTimer() {
  const { addStudyMinutes, todayMinutes, settings } = useApp();
  const [presetMinutes, setPresetMinutes] = useState(15);
  const [secondsLeft, setSecondsLeft] = useState(15 * 60);
  const [running, setRunning] = useState(false);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          addStudyMinutes(presetMinutes);
          setSavedNotice(`+${presetMinutes} phút đã cộng vào mục tiêu hôm nay!`);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running, presetMinutes, addStudyMinutes]);

  const selectPreset = (mins: number) => {
    setRunning(false);
    setPresetMinutes(mins);
    setSecondsLeft(mins * 60);
    setSavedNotice(null);
  };

  const handleCompleteEarly = () => {
    const elapsedMins = Math.max(1, Math.round((presetMinutes * 60 - secondsLeft) / 60));
    setRunning(false);
    addStudyMinutes(elapsedMins);
    setSecondsLeft(presetMinutes * 60);
    setSavedNotice(`Đã ghi nhận +${elapsedMins} phút học tập!`);
  };

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const ss = String(secondsLeft % 60).padStart(2, "0");
  const pct = Math.min(100, Math.round((todayMinutes / settings.dailyGoalMinutes) * 100));

  return (
    <div className="surface-card p-4">
      <div className="mb-3 flex items-center justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--accent-cyan)" }}>
            Phiên học 60 phút / ngày
          </p>
          <p className="mt-0.5 text-sm font-bold">
            Hôm nay: {todayMinutes} / {settings.dailyGoalMinutes} phút ({pct}%)
          </p>
        </div>
        <div className="font-mono text-2xl font-bold tracking-tight" style={{ color: running ? "var(--accent-emerald)" : "var(--text-primary)" }}>
          {mm}:{ss}
        </div>
      </div>

      {/* Progress bar */}
      <div className="mb-3 h-2 w-full overflow-hidden rounded-full" style={{ backgroundColor: "var(--bg-surface-2)" }}>
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{
            width: `${pct}%`,
            background: "linear-gradient(90deg, #10b981, #06b6d4)",
          }}
        />
      </div>

      {/* Preset chips */}
      <div className="mb-3 grid grid-cols-4 gap-1.5">
        {[10, 15, 20, 60].map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => selectPreset(m)}
            className="min-h-[40px] rounded-xl border font-mono text-xs font-semibold transition-all active:scale-95"
            style={{
              backgroundColor:
                presetMinutes === m ? "rgba(6, 182, 212, 0.16)" : "var(--bg-surface-2)",
              borderColor:
                presetMinutes === m ? "var(--accent-cyan)" : "var(--border-subtle)",
              color: presetMinutes === m ? "var(--accent-cyan)" : "var(--text-secondary)",
            }}
          >
            {m}p
          </button>
        ))}
      </div>

      {/* Controls */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => {
            setSavedNotice(null);
            if (secondsLeft === 0) setSecondsLeft(presetMinutes * 60);
            setRunning((r) => !r);
          }}
          className="flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-xl font-semibold text-sm text-slate-950 transition-all active:scale-[0.98]"
          style={{
            background: running
              ? "linear-gradient(135deg, #f59e0b, #fbbf24)"
              : "linear-gradient(135deg, #10b981, #06b6d4)",
          }}
        >
          {running ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          <span>{running ? "Tạm dừng" : "Bắt đầu bấm giờ"}</span>
        </button>

        {secondsLeft < presetMinutes * 60 && (
          <button
            type="button"
            onClick={handleCompleteEarly}
            title="Lưu thời gian đã học"
            className="flex min-h-[46px] items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition-all active:scale-95"
            style={{
              backgroundColor: "rgba(16, 185, 129, 0.14)",
              borderColor: "rgba(16, 185, 129, 0.35)",
              color: "var(--accent-emerald)",
            }}
          >
            <CheckCircle2 className="h-4 w-4" />
            <span>Lưu</span>
          </button>
        )}

        <button
          type="button"
          aria-label="Reset đồng hồ"
          onClick={() => {
            setRunning(false);
            setSecondsLeft(presetMinutes * 60);
          }}
          className="flex h-[46px] w-[46px] items-center justify-center rounded-xl border transition-all active:scale-95"
          style={{
            backgroundColor: "var(--bg-surface-2)",
            borderColor: "var(--border-subtle)",
            color: "var(--text-muted)",
          }}
        >
          <RotateCcw className="h-4 w-4" />
        </button>
      </div>

      {savedNotice && (
        <p className="mt-2.5 text-center text-xs font-medium text-emerald-400">
          {savedNotice}
        </p>
      )}
    </div>
  );
}
