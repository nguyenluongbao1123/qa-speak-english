"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Award,
  BookOpen,
  Bot,
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Circle,
  ExternalLink,
  Flame,
  Sparkles,
  Target,
} from "lucide-react";
import {
  DEFAULT_JIRA_BOARD_URL,
  LEARNING_MODULES,
  SIXTEEN_DAY_ROADMAP,
} from "@/data";
import { useApp } from "@/context/AppContext";
import { getBestAttempt, getEffectiveJiraStatus } from "@/lib/storage";
import { StudyTimer } from "@/components/StudyTimer";

export default function HomePage() {
  const {
    progress,
    settings,
    streak,
    todayCompletedBlocks,
    toggleDailyBlock,
    setActiveModuleId,
  } = useApp();

  const [showFull16Days, setShowFull16Days] = useState(false);

  const doneCount = LEARNING_MODULES.filter(
    (m) => getEffectiveJiraStatus(progress, m.jiraKey, m.defaultJiraStatus) === "Done"
  ).length;

  const passedCount = LEARNING_MODULES.filter(
    (m) => getBestAttempt(progress.attempts, m.id)?.passed
  ).length;

  // Determine active focus module (fallback to first non-Done module)
  const activeModule =
    LEARNING_MODULES.find((m) => m.id === progress.activeModuleId) ||
    LEARNING_MODULES.find(
      (m) => getEffectiveJiraStatus(progress, m.jiraKey, m.defaultJiraStatus) !== "Done"
    ) ||
    LEARNING_MODULES[0];

  const activeStatus = getEffectiveJiraStatus(
    progress,
    activeModule.jiraKey,
    activeModule.defaultJiraStatus
  );
  const activeBest = getBestAttempt(progress.attempts, activeModule.id);

  return (
    <div className="space-y-4 px-4 pt-4">
      {/* Top App Bar */}
      <header className="flex items-center justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-400 to-cyan-500 font-mono text-xs font-black text-slate-950">
              QA
            </span>
            <h1 className="text-lg font-extrabold tracking-tight">QA Speak</h1>
          </div>
          <p className="mt-0.5 text-xs" style={{ color: "var(--text-muted)" }}>
            Senior Healthcare QA · Jira KAN Roadmap
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div
            className="flex min-h-[40px] items-center gap-1 rounded-xl border px-2.5 font-mono text-xs font-bold"
            style={{
              backgroundColor: "rgba(245, 158, 11, 0.12)",
              borderColor: "rgba(245, 158, 11, 0.3)",
              color: "#fbbf24",
            }}
          >
            <Flame className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
            <span>{streak}d</span>
          </div>

          <a
            href={settings.jiraBoardUrl || DEFAULT_JIRA_BOARD_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="flex min-h-[40px] items-center gap-1 rounded-xl border px-2.5 text-xs font-semibold transition-all active:scale-95"
            style={{
              backgroundColor: "var(--bg-surface)",
              borderColor: "var(--border-subtle)",
              color: "var(--accent-cyan)",
            }}
          >
            <span>Jira</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </header>

      {/* Overall Board Progress Strip */}
      <div className="grid grid-cols-3 gap-2">
        <div className="surface-card p-3 text-center">
          <p className="font-mono text-lg font-extrabold text-emerald-400">
            {passedCount}/8
          </p>
          <p className="text-[11px] font-medium" style={{ color: "var(--text-muted)" }}>
            Pass ≥ 80đ
          </p>
        </div>
        <div className="surface-card p-3 text-center">
          <p className="font-mono text-lg font-extrabold text-cyan-400">
            {doneCount}/8
          </p>
          <p className="text-[11px] font-medium" style={{ color: "var(--text-muted)" }}>
            Jira Done
          </p>
        </div>
        <div className="surface-card p-3 text-center">
          <p className="font-mono text-lg font-extrabold text-amber-400">
            {progress.masteredVocabIds.length}
          </p>
          <p className="text-[11px] font-medium" style={{ color: "var(--text-muted)" }}>
            Từ đã thuộc
          </p>
        </div>
      </div>

      {/* Active Focus Module Hero Card */}
      <section
        className="surface-card relative overflow-hidden p-4"
        style={{
          background:
            "linear-gradient(155deg, rgba(16,185,129,0.13), rgba(6,182,212,0.06) 55%, var(--bg-surface))",
          borderColor: "rgba(16, 185, 129, 0.32)",
        }}
      >
        <div className="mb-2 flex items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="rounded-lg bg-emerald-500/20 px-2 py-0.5 font-mono text-[11px] font-bold text-emerald-300">
              {activeModule.jiraKey} · {activeModule.id}
            </span>
            <span
              className="rounded-lg px-2 py-0.5 font-mono text-[11px] font-bold"
              style={{
                backgroundColor:
                  activeModule.priority === "High"
                    ? "rgba(244, 63, 94, 0.16)"
                    : "rgba(245, 158, 11, 0.16)",
                color: activeModule.priority === "High" ? "#fb7185" : "#fbbf24",
              }}
            >
              {activeModule.priority}
            </span>
            <span
              className="rounded-lg px-2 py-0.5 text-[11px] font-semibold"
              style={{
                backgroundColor: "var(--bg-surface-2)",
                color: "var(--text-secondary)",
              }}
            >
              {activeStatus}
            </span>
          </div>

          {activeBest && (
            <span
              className="font-mono text-xs font-extrabold"
              style={{
                color: activeBest.passed ? "#34d399" : "#fbbf24",
              }}
            >
              Best: {activeBest.totalScore}/100
            </span>
          )}
        </div>

        <h2 className="text-base font-extrabold leading-snug">
          {activeModule.title}
        </h2>
        <p className="mt-1.5 text-xs leading-relaxed" style={{ color: "var(--text-secondary)" }}>
          {activeModule.goal}
        </p>

        {/* Quick module switcher pills */}
        <div className="mt-3 flex gap-1.5 overflow-x-auto pb-1">
          {LEARNING_MODULES.map((m) => {
            const isSel = m.id === activeModule.id;
            const isDone =
              getEffectiveJiraStatus(progress, m.jiraKey, m.defaultJiraStatus) === "Done";
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => setActiveModuleId(m.id)}
                className="shrink-0 rounded-lg border px-2.5 py-1.5 font-mono text-[11px] font-bold transition-all active:scale-95"
                style={{
                  backgroundColor: isSel
                    ? "var(--accent-emerald)"
                    : "var(--bg-surface-2)",
                  borderColor: isSel
                    ? "var(--accent-emerald)"
                    : "var(--border-subtle)",
                  color: isSel
                    ? "#042f2e"
                    : isDone
                      ? "#34d399"
                      : "var(--text-secondary)",
                }}
              >
                {m.id}
                {isDone ? " ✓" : ""}
              </button>
            );
          })}
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2.5">
          <Link
            href={`/module/${activeModule.id}`}
            className="flex min-h-[48px] items-center justify-center gap-2 rounded-xl border text-xs font-bold transition-all active:scale-[0.98]"
            style={{
              backgroundColor: "var(--bg-surface)",
              borderColor: "var(--border-strong)",
              color: "var(--text-primary)",
            }}
          >
            <BookOpen className="h-4 w-4 text-cyan-400" />
            <span>Học Vocab & Mẫu câu</span>
          </Link>
          <Link
            href={`/module/${activeModule.id}?tab=test`}
            className="flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-400 to-cyan-400 text-xs font-extrabold text-slate-950 transition-all active:scale-[0.98]"
          >
            <Award className="h-4 w-4" />
            <span>Thi Pass Gate (≥80)</span>
          </Link>
        </div>
      </section>

      {/* Quick Launch Bilingual AI Voice Coach */}
      <Link
        href="/coach"
        className="surface-card flex items-center justify-between gap-3 p-3.5 transition-all active:scale-[0.99]"
        style={{
          background:
            "linear-gradient(135deg, rgba(6,182,212,0.14), rgba(16,185,129,0.1))",
          borderColor: "rgba(6, 182, 212, 0.35)",
        }}
      >
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-400 to-cyan-400 text-slate-950">
            <Bot className="h-5 w-5" />
          </span>
          <div>
            <p className="text-sm font-extrabold">Nói chuyện với AI Gia sư Song ngữ</p>
            <p className="text-[11px]" style={{ color: "var(--text-secondary)" }}>
              Luyện nói EN bằng Mic · Bí từ hỏi tiếng Việt, AI giải thích & sửa lỗi ngay
            </p>
          </div>
        </div>
        <ChevronRight className="h-5 w-5 shrink-0 text-cyan-400" />
      </Link>

      {/* 60-Minute Daily Timer */}
      <StudyTimer />

      {/* Daily 60-Minute Action Checklist for Active Module */}
      <section className="surface-card space-y-3 p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Target className="h-4 w-4 text-emerald-400" />
            <h3 className="text-sm font-bold">
              Checklist 60 phút · {activeModule.id}
            </h3>
          </div>
          <span className="font-mono text-xs font-semibold text-cyan-400">
            {activeModule.recommendedDays}
          </span>
        </div>

        <div className="space-y-2">
          {activeModule.dailyPlan60m.map((block) => {
            const done = todayCompletedBlocks.includes(block.id);
            return (
              <div
                key={block.id}
                onClick={() => toggleDailyBlock(block.id, block.minutes)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    toggleDailyBlock(block.id, block.minutes);
                  }
                }}
                className="flex min-h-[56px] cursor-pointer items-start gap-3 rounded-2xl border p-3 transition-all active:scale-[0.99]"
                style={{
                  backgroundColor: done
                    ? "rgba(16, 185, 129, 0.1)"
                    : "var(--bg-surface-2)",
                  borderColor: done
                    ? "rgba(16, 185, 129, 0.35)"
                    : "var(--border-subtle)",
                }}
              >
                <span className="mt-0.5 shrink-0">
                  {done ? (
                    <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                  ) : (
                    <Circle className="h-5 w-5" style={{ color: "var(--text-muted)" }} />
                  )}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p
                      className={`text-xs font-bold ${
                        done ? "line-through opacity-75" : ""
                      }`}
                    >
                      {block.title}
                    </p>
                    <span className="shrink-0 rounded-md bg-cyan-500/15 px-1.5 py-0.5 font-mono text-[11px] font-bold text-cyan-300">
                      {block.minutes}p
                    </span>
                  </div>
                  <p
                    className="mt-1 text-[11px] leading-relaxed"
                    style={{ color: "var(--text-muted)" }}
                  >
                    {block.activity}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 16-Day 1h/day Roadmap Accordion */}
      <section className="surface-card overflow-hidden">
        <button
          type="button"
          onClick={() => setShowFull16Days((v) => !v)}
          className="flex min-h-[54px] w-full items-center justify-between px-4 py-3 text-left"
        >
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-cyan-400" />
            <div>
              <p className="text-sm font-bold">Lộ trình 16 ngày (1 tiếng / ngày)</p>
              <p className="text-[11px]" style={{ color: "var(--text-muted)" }}>
                2 ngày / học phần · Ngày chẵn thi Pass Gate kéo Done Jira
              </p>
            </div>
          </div>
          {showFull16Days ? (
            <ChevronUp className="h-5 w-5" style={{ color: "var(--text-muted)" }} />
          ) : (
            <ChevronDown className="h-5 w-5" style={{ color: "var(--text-muted)" }} />
          )}
        </button>

        {showFull16Days && (
          <div className="space-y-1.5 border-t px-3 pb-3 pt-2.5" style={{ borderColor: "var(--border-subtle)" }}>
            {SIXTEEN_DAY_ROADMAP.map((item) => {
              const isPassed = Boolean(
                getBestAttempt(progress.attempts, item.moduleId)?.passed
              );
              return (
                <Link
                  key={item.day}
                  href={`/module/${item.moduleId}${item.day % 2 === 0 ? "?tab=test" : ""}`}
                  className="flex min-h-[48px] items-center justify-between gap-2 rounded-xl px-3 py-2 transition-colors"
                  style={{ backgroundColor: "var(--bg-surface-2)" }}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono text-[11px] font-bold text-emerald-400">
                        Ngày {item.day}
                      </span>
                      <span className="font-mono text-[10px]" style={{ color: "var(--text-muted)" }}>
                        · {item.jiraKey}
                      </span>
                      {isPassed && (
                        <Sparkles className="h-3 w-3 text-emerald-400" />
                      )}
                    </div>
                    <p className="truncate text-xs font-semibold">
                      {item.focusTitle}
                    </p>
                    <p className="truncate text-[11px]" style={{ color: "var(--text-muted)" }}>
                      {item.sessionGoal}
                    </p>
                  </div>
                  <ChevronRight className="h-4 w-4 shrink-0" style={{ color: "var(--text-muted)" }} />
                </Link>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
