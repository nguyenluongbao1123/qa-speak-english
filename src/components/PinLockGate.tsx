"use client";

import { useState } from "react";
import { Eye, EyeOff, Loader2, Lock, ShieldCheck } from "lucide-react";
import { useApp } from "@/context/AppContext";

export function PinLockGate({ children }: { children: React.ReactNode }) {
  const { serverConfig, unlockWithPin } = useApp();
  const [pin, setPin] = useState("");
  const [showPin, setShowPin] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!serverConfig.loaded) {
    return (
      <div className="flex min-h-[100dvh] flex-col items-center justify-center gap-3 px-6 text-center">
        <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-400 to-cyan-500 font-mono text-base font-black text-slate-950">
          QA
        </span>
        <Loader2 className="h-5 w-5 animate-spin text-emerald-400" />
      </div>
    );
  }

  if (serverConfig.pinRequired && !serverConfig.unlocked) {
    const handleUnlock = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!pin.trim() || submitting) return;
      setSubmitting(true);
      setError(null);
      const res = await unlockWithPin(pin.trim());
      if (!res.ok) {
        setError(res.message);
      } else {
        setPin("");
      }
      setSubmitting(false);
    };

    return (
      <div className="flex min-h-[100dvh] flex-col items-center justify-center px-5 py-8">
        <form
          onSubmit={handleUnlock}
          className="surface-card w-full space-y-5 p-6"
          style={{
            borderColor: "rgba(16, 185, 129, 0.35)",
          }}
        >
          <div className="space-y-2 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-400">
              <Lock className="h-7 w-7" />
            </div>
            <h1 className="text-lg font-extrabold tracking-tight">
              QA Speak · Khóa bảo mật
            </h1>
            <p className="text-xs leading-relaxed" style={{ color: "var(--text-muted)" }}>
              Nhập mã PIN truy cập để sử dụng Gemini AI Examiner và đồng bộ Jira KAN đã cấu hình sẵn trên server.
            </p>
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-semibold">Mã PIN truy cập</label>
            <div className="relative flex items-center">
              <input
                type={showPin ? "text" : "password"}
                inputMode="numeric"
                autoComplete="one-time-code"
                autoFocus
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                placeholder="Nhập mã PIN của bạn..."
                className="min-h-[50px] w-full rounded-xl border pl-4 pr-12 font-mono text-base tracking-widest outline-none focus:border-emerald-500"
                style={{
                  backgroundColor: "var(--bg-surface-2)",
                  borderColor: error ? "var(--accent-rose)" : "var(--border-subtle)",
                  color: "var(--text-primary)",
                }}
              />
              <button
                type="button"
                onClick={() => setShowPin((v) => !v)}
                aria-label={showPin ? "Ẩn PIN" : "Hiện PIN"}
                className="absolute right-2 flex h-10 w-10 items-center justify-center rounded-lg"
                style={{ color: "var(--text-muted)" }}
              >
                {showPin ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {error && <p className="text-xs font-semibold text-rose-400">{error}</p>}
          </div>

          <button
            type="submit"
            disabled={submitting || !pin.trim()}
            className="flex min-h-[50px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-400 to-cyan-400 text-sm font-extrabold text-slate-950 transition-all active:scale-[0.98] disabled:opacity-50"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Đang xác thực...</span>
              </>
            ) : (
              <span>Mở khóa QA Speak</span>
            )}
          </button>

          <div
            className="flex items-center justify-center gap-1.5 text-[11px]"
            style={{ color: "var(--text-muted)" }}
          >
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
            <span>Bảo vệ bởi HttpOnly + SameSite Cookie (30 ngày)</span>
          </div>
        </form>
      </div>
    );
  }

  return <>{children}</>;
}
