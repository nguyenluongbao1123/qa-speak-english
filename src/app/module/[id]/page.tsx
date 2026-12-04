"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  Award,
  BookOpen,
  CheckCircle2,
  Circle,
  Clock,
  ExternalLink,
  MessageSquareQuote,
  Sparkles,
} from "lucide-react";
import { getModuleById } from "@/data";
import { useApp } from "@/context/AppContext";
import { getBestAttempt, getEffectiveJiraStatus } from "@/lib/storage";
import { SpeakButton } from "@/components/SpeakButton";
import { PassGateTest } from "@/components/PassGateTest";
import { JiraStatus } from "@/types/curriculum";

type ModuleTab = "study" | "plan" | "test";

function ModuleDetailContent() {
  const params = useParams<{ id: string }>();
  const searchParams = useSearchParams();
  const initialTab = (searchParams.get("tab") as ModuleTab) || "study";

  const {
    progress,
    todayCompletedBlocks,
    toggleVocabMastered,
    toggleDailyBlock,
    setActiveModuleId,
    updateJiraStatusLocal,
  } = useApp();

  const [tab, setTab] = useState<ModuleTab>(
    ["study", "plan", "test"].includes(initialTab) ? initialTab : "study"
  );

  const mod = getModuleById(params?.id || "ENG-01");

  useEffect(() => {
    if (mod) {
      setActiveModuleId(mod.id);
    }
  }, [mod, setActiveModuleId]);

  if (!mod) {
    return (
      <div className="space-y-4 px-4 pt-6 text-center">
        <p className="text-sm font-bold">Không tìm thấy học phần này.</p>
        <Link
          href="/modules"
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-emerald-500 px-4 text-xs font-bold text-slate-950"
        >
          <ArrowLeft className="h-4 w-4" />
          Quay lại danh sách
        </Link>
      </div>
    );
  }

  const jiraStatus = getEffectiveJiraStatus(
    progress,
    mod.jiraKey,
    mod.defaultJiraStatus
  );
  const bestAttempt = getBestAttempt(progress.attempts, mod.id);

  const cycleLocalStatus = () => {
    const order: JiraStatus[] = ["To Do", "In Progress", "Done"];
    const next = order[(order.indexOf(jiraStatus) + 1) % order.length];
    updateJiraStatusLocal(mod.jiraKey, next);
  };

  return (
    <div className="space-y-4 px-4 pt-3">
      {/* Top bar */}
      <header className="flex items-center justify-between gap-2">
        <Link
          href="/modules"
          className="flex h-11 w-11 items-center justify-center rounded-xl border transition-all active:scale-95"
          style={{
            backgroundColor: "var(--bg-surface)",
            borderColor: "var(--border-subtle)",
          }}
          aria-label="Quay lại lộ trình"
        >
          <ArrowLeft className="h-5 w-5" />
        </Link>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={cycleLocalStatus}
            title="Chạm để đổi trạng thái cục bộ"
            className="min-h-[38px] rounded-xl border px-3 font-mono text-xs font-bold transition-all active:scale-95"
            style={{
              backgroundColor:
                jiraStatus === "Done"
                  ? "rgba(16, 185, 129, 0.16)"
                  : jiraStatus === "In Progress"
                    ? "rgba(245, 158, 11, 0.16)"
                    : "var(--bg-surface)",
              borderColor:
                jiraStatus === "Done"
                  ? "rgba(16, 185, 129, 0.45)"
                  : "var(--border-subtle)",
              color:
                jiraStatus === "Done"
                  ? "#34d399"
                  : jiraStatus === "In Progress"
                    ? "#fbbf24"
                    : "var(--text-secondary)",
            }}
          >
            {jiraStatus}
          </button>

          <a
            href={mod.jiraUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[38px] items-center gap-1 rounded-xl border px-3 font-mono text-xs font-bold"
            style={{
              backgroundColor: "var(--bg-surface)",
              borderColor: "var(--border-subtle)",
              color: "var(--accent-cyan)",
            }}
          >
            <span>{mod.jiraKey}</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </header>

      {/* Module Title Card */}
      <div className="surface-card space-y-2 p-4">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="rounded-md bg-emerald-500/15 px-2 py-0.5 font-mono text-[11px] font-bold text-emerald-300">
            {mod.id}
          </span>
          <span className="text-[11px] font-semibold" style={{ color: "var(--text-muted)" }}>
            {mod.phaseLabel} · {mod.recommendedDays}
          </span>
          {bestAttempt && (
            <span
              className="ml-auto rounded-md px-2 py-0.5 font-mono text-[11px] font-extrabold"
              style={{
                backgroundColor: bestAttempt.passed
                  ? "rgba(16, 185, 129, 0.16)"
                  : "rgba(245, 158, 11, 0.16)",
                color: bestAttempt.passed ? "#34d399" : "#fbbf24",
              }}
            >
              Best: {bestAttempt.totalScore}/100
            </span>
          )}
        </div>

        <h1 className="text-base font-extrabold leading-snug">{mod.title}</h1>
        <p className="text-xs leading-relaxed" style={{ color: "var(--text-secondary)" }}>
          {mod.goal}
        </p>
      </div>

      {/* Segmented Control (3 tabs) */}
      <div
        className="grid grid-cols-3 gap-1 rounded-2xl border p-1"
        style={{
          backgroundColor: "var(--bg-surface)",
          borderColor: "var(--border-subtle)",
        }}
      >
        {[
          { id: "study" as ModuleTab, label: "Học bài", icon: BookOpen },
          { id: "plan" as ModuleTab, label: "Lộ trình 60p", icon: Clock },
          { id: "test" as ModuleTab, label: "Thi ≥ 80đ", icon: Award },
        ].map((item) => {
          const active = tab === item.id;
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl text-xs font-bold transition-all active:scale-95"
              style={{
                backgroundColor: active
                  ? item.id === "test"
                    ? "var(--accent-emerald)"
                    : "var(--bg-surface-2)"
                  : "transparent",
                color: active
                  ? item.id === "test"
                    ? "#042f2e"
                    : "var(--text-primary)"
                  : "var(--text-muted)",
              }}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: STUDY (VOCAB + TEMPLATES + VINGLISH REHAB) */}
      {tab === "study" && (
        <div className="space-y-5">
          {/* Core Vocabulary */}
          <section className="space-y-2.5">
            <div className="flex items-center justify-between px-1">
              <h2 className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                1. Từ vựng chuyên ngành ({mod.vocab.length})
              </h2>
              <span className="text-[11px]" style={{ color: "var(--text-muted)" }}>
                Bấm loa để nghe & nhại
              </span>
            </div>

            <div className="space-y-2.5">
              {mod.vocab.map((v) => {
                const mastered = progress.masteredVocabIds.includes(v.id);
                return (
                  <div
                    key={v.id}
                    className="surface-card space-y-2 p-3.5"
                    style={{
                      borderColor: mastered
                        ? "rgba(16, 185, 129, 0.35)"
                        : "var(--border-subtle)",
                    }}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="font-mono text-sm font-extrabold text-cyan-300">
                            {v.term}
                          </span>
                          {v.ipa && (
                            <span
                              className="font-mono text-[11px]"
                              style={{ color: "var(--text-muted)" }}
                            >
                              {v.ipa}
                            </span>
                          )}
                        </div>
                        <p className="mt-1 text-xs font-medium">{v.viMeaning}</p>
                      </div>

                      <div className="flex shrink-0 items-center gap-1.5">
                        <SpeakButton text={`${v.term}. ${v.example}`} compact />
                        <button
                          type="button"
                          onClick={() => toggleVocabMastered(v.id)}
                          aria-label={mastered ? "Bỏ đánh dấu đã thuộc" : "Đánh dấu đã thuộc"}
                          className="flex h-11 w-11 items-center justify-center rounded-xl border transition-all active:scale-95"
                          style={{
                            backgroundColor: mastered
                              ? "rgba(16, 185, 129, 0.16)"
                              : "var(--bg-surface-2)",
                            borderColor: mastered
                              ? "var(--accent-emerald)"
                              : "var(--border-subtle)",
                            color: mastered ? "#34d399" : "var(--text-muted)",
                          }}
                        >
                          {mastered ? (
                            <CheckCircle2 className="h-4 w-4" />
                          ) : (
                            <Circle className="h-4 w-4" />
                          )}
                        </button>
                      </div>
                    </div>

                    <p
                      className="rounded-xl px-3 py-2 text-xs italic leading-relaxed"
                      style={{
                        backgroundColor: "var(--bg-surface-2)",
                        color: "var(--text-secondary)",
                      }}
                    >
                      &ldquo;{v.example}&rdquo;
                    </p>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Native Templates */}
          <section className="space-y-2.5">
            <h2 className="flex items-center gap-1.5 px-1 text-xs font-bold uppercase tracking-wider text-cyan-400">
              <MessageSquareQuote className="h-4 w-4" />
              <span>2. Mẫu câu chuẩn Native IT ({mod.templates.length})</span>
            </h2>

            <div className="space-y-3">
              {mod.templates.map((tpl) => (
                <div key={tpl.id} className="surface-card space-y-2.5 p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-xs font-bold text-emerald-400">
                        {tpl.label}
                      </p>
                      <p className="text-[11px]" style={{ color: "var(--text-muted)" }}>
                        {tpl.context}
                      </p>
                    </div>
                    <SpeakButton text={tpl.english} compact />
                  </div>

                  <p className="whitespace-pre-line rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-3 text-sm font-medium leading-relaxed">
                    {tpl.english}
                  </p>

                  <p className="text-xs" style={{ color: "var(--text-muted)" }}>
                    💡 {tpl.viNote}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Vinglish Rehab */}
          <section className="space-y-2.5">
            <h2 className="flex items-center gap-1.5 px-1 text-xs font-bold uppercase tracking-wider text-amber-400">
              <AlertTriangle className="h-4 w-4" />
              <span>3. Bẫy Vinglish cần tránh ({mod.vinglishFixes.length})</span>
            </h2>

            <div className="space-y-2.5">
              {mod.vinglishFixes.map((vf) => (
                <div key={vf.id} className="surface-card space-y-2 p-3.5 text-xs">
                  <p className="text-rose-400 line-through">❌ {vf.vinglish}</p>
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-semibold text-emerald-400">
                      ✅ {vf.native}
                    </p>
                    <SpeakButton text={vf.native} compact />
                  </div>
                  <p style={{ color: "var(--text-muted)" }}>{vf.why}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Jump to Pass Gate CTA */}
          <button
            type="button"
            onClick={() => {
              setTab("test");
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-400 to-cyan-400 text-sm font-extrabold text-slate-950 transition-all active:scale-[0.98]"
          >
            <Sparkles className="h-4 w-4" />
            <span>Sẵn sàng! Làm bài Test Pass Gate {mod.id}</span>
          </button>
        </div>
      )}

      {/* TAB 2: 60-MINUTE DAILY PLAN */}
      {tab === "plan" && (
        <div className="space-y-3">
          <div className="surface-card p-4">
            <p className="text-xs font-bold text-cyan-400">
              Kế hoạch 60 phút cho {mod.id} ({mod.jiraKey})
            </p>
            <p className="mt-1 text-xs leading-relaxed" style={{ color: "var(--text-secondary)" }}>
              Chạm từng bước khi hoàn thành để tự động cộng thời gian vào mục tiêu 1 tiếng mỗi ngày.
            </p>
          </div>

          {mod.dailyPlan60m.map((block, i) => {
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
                className="surface-card flex cursor-pointer items-start gap-3 p-4 transition-all active:scale-[0.99]"
                style={{
                  borderColor: done
                    ? "rgba(16, 185, 129, 0.45)"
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
                    <p className="text-xs font-bold">
                      Bước {i + 1}: {block.title}
                    </p>
                    <span className="shrink-0 rounded-md bg-emerald-500/15 px-2 py-0.5 font-mono text-xs font-bold text-emerald-300">
                      {block.minutes}p
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed" style={{ color: "var(--text-secondary)" }}>
                    {block.activity}
                  </p>
                </div>
              </div>
            );
          })}

          <div className="surface-card space-y-1.5 p-4 text-xs">
            <p className="font-bold text-emerald-400">Điều kiện kéo Done trên Jira:</p>
            <p style={{ color: "var(--text-secondary)" }}>{mod.passCondition}</p>
          </div>
        </div>
      )}

      {/* TAB 3: PASS GATE TEST */}
      {tab === "test" && <PassGateTest module={mod} />}
    </div>
  );
}

export default function ModuleDetailPage() {
  return (
    <Suspense
      fallback={
        <div className="px-4 pt-8 text-center text-xs text-slate-400">
          Đang tải học phần...
        </div>
      }
    >
      <ModuleDetailContent />
    </Suspense>
  );
}
