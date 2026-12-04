"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Award,
  CheckCircle2,
  ChevronRight,
  Clock,
  ExternalLink,
  Loader2,
  RefreshCw,
} from "lucide-react";
import { DEFAULT_JIRA_BOARD_URL, LEARNING_MODULES } from "@/data";
import { useApp } from "@/context/AppContext";
import { getBestAttempt, getEffectiveJiraStatus } from "@/lib/storage";

type FilterMode = "all" | "high" | "open" | "passed";

const PHASES = [
  { id: "phase-1", title: "Phase 1 · Daily Core (Stand-up & Bug Triage)" },
  { id: "phase-2", title: "Phase 2 · Technical Depth (API/EDI & Playwright PR)" },
  { id: "phase-3", title: "Phase 3 · Senior Influence (Security, Grooming & BLUF)" },
  { id: "phase-4", title: "Phase 4 · Capstone Interview (Senior QA & Upwork)" },
];

export default function ModulesPage() {
  const { progress, settings, syncAllJiraStatuses } = useApp();
  const [filter, setFilter] = useState<FilterMode>("all");
  const [syncing, setSyncing] = useState(false);
  const [syncNotice, setSyncNotice] = useState<{ ok: boolean; text: string } | null>(
    null
  );

  const hasJiraToken = Boolean(
    settings.jiraEmail.trim() && settings.jiraApiToken.trim()
  );

  const handleSync = async () => {
    setSyncing(true);
    setSyncNotice(null);
    const res = await syncAllJiraStatuses();
    setSyncNotice({ ok: res.ok, text: res.message });
    setSyncing(false);
  };

  const filteredModules = LEARNING_MODULES.filter((mod) => {
    const status = getEffectiveJiraStatus(progress, mod.jiraKey, mod.defaultJiraStatus);
    const best = getBestAttempt(progress.attempts, mod.id);
    if (filter === "high") return mod.priority === "High";
    if (filter === "open") return status !== "Done";
    if (filter === "passed") return Boolean(best?.passed);
    return true;
  });

  return (
    <div className="space-y-4 px-4 pt-4">
      {/* Header */}
      <header className="flex items-start justify-between gap-2">
        <div>
          <h1 className="text-lg font-extrabold tracking-tight">
            Lộ trình Jira KAN-20 → KAN-27
          </h1>
          <p className="mt-0.5 text-xs" style={{ color: "var(--text-muted)" }}>
            8 học phần chuyên ngành QA · Pass ≥ 80/100 → Done
          </p>
        </div>

        <a
          href={settings.jiraBoardUrl || DEFAULT_JIRA_BOARD_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-[40px] shrink-0 items-center gap-1 rounded-xl border px-3 text-xs font-semibold"
          style={{
            backgroundColor: "var(--bg-surface)",
            borderColor: "var(--border-subtle)",
            color: "var(--accent-cyan)",
          }}
        >
          <span>Board 2</span>
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
      </header>

      {/* Filter & Jira Sync Row */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex gap-1.5 overflow-x-auto pb-1">
          {[
            { id: "all", label: "Tất cả (8)" },
            { id: "high", label: "High (6)" },
            { id: "open", label: "Chưa Done" },
            { id: "passed", label: "Đã Pass" },
          ].map((f) => {
            const active = filter === f.id;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => setFilter(f.id as FilterMode)}
                className="min-h-[38px] shrink-0 rounded-xl border px-3 text-xs font-semibold transition-all active:scale-95"
                style={{
                  backgroundColor: active
                    ? "rgba(16, 185, 129, 0.16)"
                    : "var(--bg-surface)",
                  borderColor: active
                    ? "var(--accent-emerald)"
                    : "var(--border-subtle)",
                  color: active ? "var(--accent-emerald)" : "var(--text-secondary)",
                }}
              >
                {f.label}
              </button>
            );
          })}
        </div>

        {hasJiraToken && (
          <button
            type="button"
            disabled={syncing}
            onClick={handleSync}
            aria-label="Đồng bộ Jira"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border transition-all active:scale-95"
            style={{
              backgroundColor: "var(--bg-surface)",
              borderColor: "var(--border-subtle)",
              color: "var(--accent-cyan)",
            }}
          >
            {syncing ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <RefreshCw className="h-4 w-4" />
            )}
          </button>
        )}
      </div>

      {syncNotice && (
        <p
          className={`rounded-xl border px-3 py-2 text-xs font-semibold ${
            syncNotice.ok
              ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
              : "border-rose-500/30 bg-rose-500/10 text-rose-300"
          }`}
        >
          {syncNotice.text}
        </p>
      )}

      {/* Grouped by Phase */}
      <div className="space-y-5">
        {PHASES.map((phase) => {
          const items = filteredModules.filter((m) => m.phaseId === phase.id);
          if (items.length === 0) return null;

          return (
            <section key={phase.id} className="space-y-2.5">
              <h2
                className="px-1 text-xs font-bold uppercase tracking-wider"
                style={{ color: "var(--text-muted)" }}
              >
                {phase.title}
              </h2>

              <div className="space-y-2.5">
                {items.map((mod) => {
                  const status = getEffectiveJiraStatus(
                    progress,
                    mod.jiraKey,
                    mod.defaultJiraStatus
                  );
                  const best = getBestAttempt(progress.attempts, mod.id);
                  const isDone = status === "Done";

                  return (
                    <Link
                      key={mod.id}
                      href={`/module/${mod.id}`}
                      className="surface-card block p-4 transition-all active:scale-[0.99]"
                      style={{
                        borderColor: isDone
                          ? "rgba(16, 185, 129, 0.38)"
                          : "var(--border-subtle)",
                      }}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="rounded-md bg-cyan-500/15 px-2 py-0.5 font-mono text-[11px] font-bold text-cyan-300">
                            {mod.jiraKey}
                          </span>
                          <span className="font-mono text-[11px] font-bold" style={{ color: "var(--text-secondary)" }}>
                            {mod.id}
                          </span>
                          <span
                            className="rounded-md px-1.5 py-0.5 font-mono text-[10px] font-bold"
                            style={{
                              backgroundColor:
                                mod.priority === "High"
                                  ? "rgba(244, 63, 94, 0.16)"
                                  : "rgba(245, 158, 11, 0.16)",
                              color:
                                mod.priority === "High" ? "#fb7185" : "#fbbf24",
                            }}
                          >
                            {mod.priority}
                          </span>
                        </div>

                        <span
                          className="inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold"
                          style={{
                            backgroundColor: isDone
                              ? "rgba(16, 185, 129, 0.16)"
                              : status === "In Progress"
                                ? "rgba(245, 158, 11, 0.16)"
                                : "var(--bg-surface-2)",
                            color: isDone
                              ? "#34d399"
                              : status === "In Progress"
                                ? "#fbbf24"
                                : "var(--text-muted)",
                          }}
                        >
                          {isDone ? (
                            <CheckCircle2 className="h-3 w-3" />
                          ) : (
                            <Clock className="h-3 w-3" />
                          )}
                          <span>{status}</span>
                        </span>
                      </div>

                      <h3 className="mt-2 text-sm font-bold leading-snug">
                        {mod.title}
                      </h3>

                      <div className="mt-2.5 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 text-[11px]" style={{ color: "var(--text-muted)" }}>
                          <span>{mod.recommendedDays}</span>
                          <span>·</span>
                          <span>{mod.vocab.length} thuật ngữ</span>
                          {best && (
                            <>
                              <span>·</span>
                              <span
                                className="inline-flex items-center gap-1 font-mono font-bold"
                                style={{
                                  color: best.passed ? "#34d399" : "#fbbf24",
                                }}
                              >
                                <Award className="h-3 w-3" />
                                {best.totalScore}/100
                              </span>
                            </>
                          )}
                        </div>
                        <ChevronRight className="h-4 w-4" style={{ color: "var(--text-muted)" }} />
                      </div>
                    </Link>
                  );
                })}
              </div>
            </section>
          );
        })}

        {filteredModules.length === 0 && (
          <div className="surface-card p-6 text-center text-xs" style={{ color: "var(--text-muted)" }}>
            Không có học phần nào phù hợp bộ lọc này.
          </div>
        )}
      </div>
    </div>
  );
}
