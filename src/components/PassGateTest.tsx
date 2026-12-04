"use client";

import { useState } from "react";
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  HelpCircle,
  Loader2,
  MessageSquare,
  RotateCcw,
  Send,
  Sparkles,
  XCircle,
} from "lucide-react";
import { LearningModule, TestAttemptResult, TestPart } from "@/types/curriculum";
import { useApp } from "@/context/AppContext";
import { evaluateOffline, TestSubmissionPayload } from "@/lib/offline-grader";
import { VoiceTextarea } from "./VoiceTextarea";
import { SpeakButton } from "./SpeakButton";

interface PassGateTestProps {
  module: LearningModule;
}

export function PassGateTest({ module }: PassGateTestProps) {
  const {
    settings,
    progress,
    recordAttempt,
    transitionJiraIssue,
    updateJiraStatusLocal,
  } = useApp();

  const [translations, setTranslations] = useState<Record<string, string>>({});
  const [writings, setWritings] = useState<Record<string, string>>({});
  const [mcqAnswers, setMcqAnswers] = useState<Record<string, number>>({});

  // Roleplay state keyed by partId
  const [roleplayReplies, setRoleplayReplies] = useState<Record<string, string[]>>({});
  const [roleplayDrafts, setRoleplayDrafts] = useState<Record<string, string>>({});
  const [roleplayDynamicPrompts, setRoleplayDynamicPrompts] = useState<
    Record<string, string[]>
  >({});
  const [roleplayLoading, setRoleplayLoading] = useState<Record<string, boolean>>({});

  const [shownHints, setShownHints] = useState<Record<string, boolean>>({});
  const [grading, setGrading] = useState(false);
  const [warning, setWarning] = useState<string | null>(null);
  const [result, setResult] = useState<TestAttemptResult | null>(null);
  const [expandedRefs, setExpandedRefs] = useState<Record<string, boolean>>({});

  // Jira transition state
  const [jiraBusy, setJiraBusy] = useState(false);
  const [jiraMsg, setJiraMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const hasAiKey = Boolean(settings.geminiApiKey.trim());
  const hasJiraToken = Boolean(
    settings.jiraEmail.trim() && settings.jiraApiToken.trim()
  );
  const previousAttempts = progress.attempts[module.id] || [];

  const toggleHint = (id: string) =>
    setShownHints((prev) => ({ ...prev, [id]: !prev[id] }));

  const handleSendRoleplayTurn = async (part: TestPart) => {
    const turns = part.roleplayTurns || [];
    const currentReplies = roleplayReplies[part.id] || [];
    const turnIdx = currentReplies.length;
    const draft = (roleplayDrafts[part.id] || "").trim();
    if (!draft || turnIdx >= turns.length) return;

    const updatedReplies = [...currentReplies, draft];
    setRoleplayReplies((prev) => ({ ...prev, [part.id]: updatedReplies }));
    setRoleplayDrafts((prev) => ({ ...prev, [part.id]: "" }));

    // If there is a next turn and AI key is configured, fetch live reactive pushback
    const nextIdx = turnIdx + 1;
    if (nextIdx < turns.length && hasAiKey) {
      setRoleplayLoading((prev) => ({ ...prev, [part.id]: true }));
      try {
        const dynamicList = roleplayDynamicPrompts[part.id] || [];
        const history: { speaker: string; text: string }[] = [];
        for (let i = 0; i <= turnIdx; i++) {
          history.push({
            speaker: turns[i].speaker,
            text: dynamicList[i] || turns[i].message,
          });
          history.push({ speaker: "Bao (Senior QA)", text: updatedReplies[i] });
        }
        const res = await fetch("/api/ai/roleplay", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            apiKey: settings.geminiApiKey,
            model: settings.geminiModel,
            persona: part.roleplayPersona || "IT stakeholder",
            nextSpeaker: turns[nextIdx].speaker,
            nextGoalHint: turns[nextIdx].message,
            history,
          }),
        });
        const data = await res.json();
        if (data?.reply) {
          setRoleplayDynamicPrompts((prev) => {
            const arr = [...(prev[part.id] || [])];
            arr[nextIdx] = data.reply;
            return { ...prev, [part.id]: arr };
          });
        }
      } catch {
        // Fallback silently to scripted next turn
      } finally {
        setRoleplayLoading((prev) => ({ ...prev, [part.id]: false }));
      }
    }
  };

  const handleSubmitTest = async () => {
    setGrading(true);
    setWarning(null);
    setJiraMsg(null);

    // Include any unsent roleplay draft as the current turn reply so users never lose text
    const mergedRoleplay: Record<string, string[]> = { ...roleplayReplies };
    for (const part of module.testParts) {
      if (part.type === "roleplay") {
        const cur = [...(mergedRoleplay[part.id] || [])];
        const leftover = (roleplayDrafts[part.id] || "").trim();
        if (leftover && cur.length < (part.roleplayTurns?.length || 0)) {
          cur.push(leftover);
        }
        mergedRoleplay[part.id] = cur;
      }
    }

    const payload: TestSubmissionPayload = {
      translations,
      writings,
      roleplayReplies: mergedRoleplay,
      mcqAnswers,
    };

    try {
      if (hasAiKey) {
        const res = await fetch("/api/ai/evaluate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            moduleId: module.id,
            apiKey: settings.geminiApiKey,
            model: settings.geminiModel,
            payload,
          }),
        });
        const data = await res.json();
        if (res.ok && data.result) {
          if (data.warning) setWarning(data.warning);
          recordAttempt(data.result);
          setResult(data.result);
          window.scrollTo({ top: 0, behavior: "smooth" });
          return;
        }
      }

      // Offline deterministic rubric evaluation
      const offlineResult = evaluateOffline(module, payload);
      recordAttempt(offlineResult);
      setResult(offlineResult);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      const offlineResult = evaluateOffline(module, payload);
      setWarning("Không kết nối được AI server — đã chấm tự động bằng Offline Rubric Engine.");
      recordAttempt(offlineResult);
      setResult(offlineResult);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } finally {
      setGrading(false);
    }
  };

  const handleTransitionJira = async () => {
    if (!result) return;
    setJiraBusy(true);
    setJiraMsg(null);
    const resp = await transitionJiraIssue(module, "Done", result);
    setJiraMsg({ ok: resp.ok, text: resp.message });
    if (resp.ok) {
      setResult({ ...result, jiraSynced: true });
    }
    setJiraBusy(false);
  };

  const handleResetTest = () => {
    setResult(null);
    setWarning(null);
    setJiraMsg(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // ===================== RESULT SCORECARD VIEW =====================
  if (result) {
    const circumference = 2 * Math.PI * 46;
    const strokeOffset = circumference * (1 - result.totalScore / 100);
    const ringColor = result.passed
      ? "#10b981"
      : result.totalScore >= 60
        ? "#f59e0b"
        : "#f43f5e";

    return (
      <div className="space-y-4">
        {warning && (
          <div className="flex items-start gap-2.5 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-200">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
            <span>{warning}</span>
          </div>
        )}

        {/* Hero Score Card */}
        <div
          className="surface-card relative overflow-hidden p-5 text-center"
          style={{
            borderColor: result.passed
              ? "rgba(16, 185, 129, 0.45)"
              : "rgba(244, 63, 94, 0.35)",
          }}
        >
          <div className="mb-3 flex items-center justify-center gap-2">
            <span
              className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-xs font-bold"
              style={{
                backgroundColor: result.passed
                  ? "rgba(16, 185, 129, 0.16)"
                  : "rgba(244, 63, 94, 0.16)",
                color: result.passed ? "#34d399" : "#fb7185",
              }}
            >
              {result.passed ? (
                <>
                  <Award className="h-3.5 w-3.5" />
                  PASS GATE UNLOCKED · {module.jiraKey}
                </>
              ) : (
                <>
                  <XCircle className="h-3.5 w-3.5" />
                  CHƯA ĐẠT (CẦN ≥ 80/100)
                </>
              )}
            </span>
          </div>

          <div className="relative mx-auto my-2 flex h-32 w-32 items-center justify-center">
            <svg className="h-full w-full -rotate-90" viewBox="0 0 108 108">
              <circle
                cx="54"
                cy="54"
                r="46"
                fill="none"
                stroke="rgba(148,163,184,0.16)"
                strokeWidth="9"
              />
              <circle
                cx="54"
                cy="54"
                r="46"
                fill="none"
                stroke={ringColor}
                strokeWidth="9"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={strokeOffset}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="font-mono text-3xl font-extrabold">
                {result.totalScore}
              </span>
              <span className="font-mono text-[11px]" style={{ color: "var(--text-muted)" }}>
                / 100 điểm
              </span>
            </div>
          </div>

          <p className="mt-2 text-sm leading-relaxed" style={{ color: "var(--text-secondary)" }}>
            {result.summaryFeedback}
          </p>

          <p className="mt-2 font-mono text-[11px]" style={{ color: "var(--text-muted)" }}>
            Chấm bởi:{" "}
            {result.graderMode === "ai-gemini"
              ? "Gemini AI Examiner"
              : "Offline Rubric Engine"}
          </p>
        </div>

        {/* Jira Done Action Panel when Passed */}
        {result.passed && (
          <div
            className="surface-card space-y-3 p-4"
            style={{
              background:
                "linear-gradient(145deg, rgba(16,185,129,0.14), rgba(6,182,212,0.08))",
              borderColor: "rgba(16, 185, 129, 0.4)",
            }}
          >
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-emerald-400" />
              <h3 className="text-sm font-bold">
                Sẵn sàng kéo {module.jiraKey} sang Done trên Jira!
              </h3>
            </div>

            {hasJiraToken ? (
              <button
                type="button"
                disabled={jiraBusy || result.jiraSynced}
                onClick={handleTransitionJira}
                className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 text-sm font-bold text-slate-950 transition-all active:scale-[0.98] disabled:opacity-65"
              >
                {jiraBusy ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Đang chuyển {module.jiraKey} → Done...</span>
                  </>
                ) : result.jiraSynced ? (
                  <>
                    <CheckCircle2 className="h-4 w-4" />
                    <span>Đã chuyển {module.jiraKey} sang Done trên Jira!</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" />
                    <span>Chuyển 1 chạm: {module.jiraKey} → Done + Ghi điểm</span>
                  </>
                )}
              </button>
            ) : null}

            <div className="grid grid-cols-2 gap-2">
              <a
                href={module.jiraUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-[46px] items-center justify-center gap-1.5 rounded-xl border px-3 text-xs font-bold transition-all active:scale-95"
                style={{
                  backgroundColor: "var(--bg-surface)",
                  borderColor: "var(--border-strong)",
                  color: "var(--text-primary)",
                }}
              >
                <ExternalLink className="h-3.5 w-3.5 text-cyan-400" />
                <span>Mở {module.jiraKey} trên Jira</span>
              </a>

              <button
                type="button"
                onClick={() => {
                  updateJiraStatusLocal(module.jiraKey, "Done");
                  setJiraMsg({
                    ok: true,
                    text: `Đã đánh dấu ${module.jiraKey} là Done trên app!`,
                  });
                }}
                className="flex min-h-[46px] items-center justify-center gap-1.5 rounded-xl border px-3 text-xs font-bold transition-all active:scale-95"
                style={{
                  backgroundColor: "var(--bg-surface)",
                  borderColor: "rgba(16, 185, 129, 0.4)",
                  color: "var(--accent-emerald)",
                }}
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>Đánh dấu Done cục bộ</span>
              </button>
            </div>

            {jiraMsg && (
              <p
                className={`text-xs font-semibold ${
                  jiraMsg.ok ? "text-emerald-400" : "text-rose-400"
                }`}
              >
                {jiraMsg.text}
              </p>
            )}
          </div>
        )}

        {/* Vinglish Caught */}
        {result.vinglishCaught.length > 0 && (
          <div className="surface-card space-y-2.5 border-amber-500/30 p-4">
            <h3 className="flex items-center gap-2 text-sm font-bold text-amber-400">
              <AlertTriangle className="h-4 w-4" />
              Lỗi Vinglish phát hiện ({result.vinglishCaught.length})
            </h3>
            {result.vinglishCaught.map((v, i) => (
              <div key={i} className="surface-soft space-y-1 p-3 text-xs">
                <p className="text-rose-400 line-through">❌ {v.original}</p>
                <p className="font-semibold text-emerald-400">✅ {v.better}</p>
                <p style={{ color: "var(--text-muted)" }}>{v.reason}</p>
              </div>
            ))}
          </div>
        )}

        {/* Per-Part Detailed Breakdown */}
        <div className="space-y-3">
          {result.parts.map((part) => {
            const partPass = part.score >= part.maxScore * 0.8;
            const refOpen = Boolean(expandedRefs[part.partId]);
            return (
              <div key={part.partId} className="surface-card space-y-2.5 p-4">
                <div className="flex items-start justify-between gap-2">
                  <h4 className="text-sm font-bold leading-snug">{part.title}</h4>
                  <span
                    className="shrink-0 rounded-lg px-2.5 py-1 font-mono text-xs font-bold"
                    style={{
                      backgroundColor: partPass
                        ? "rgba(16, 185, 129, 0.15)"
                        : "rgba(245, 158, 11, 0.16)",
                      color: partPass ? "#34d399" : "#fbbf24",
                    }}
                  >
                    {part.score}/{part.maxScore}đ
                  </span>
                </div>

                <p className="text-xs leading-relaxed" style={{ color: "var(--text-secondary)" }}>
                  {part.feedback}
                </p>

                {part.strengths.length > 0 && (
                  <ul className="space-y-1 text-xs text-emerald-400">
                    {part.strengths.map((s, idx) => (
                      <li key={idx}>• {s}</li>
                    ))}
                  </ul>
                )}

                {part.improvements.length > 0 && (
                  <ul className="space-y-1 text-xs text-amber-300">
                    {part.improvements.map((imp, idx) => (
                      <li key={idx}>→ {imp}</li>
                    ))}
                  </ul>
                )}

                {part.nativeSuggestion && (
                  <div className="pt-1">
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedRefs((prev) => ({
                          ...prev,
                          [part.partId]: !prev[part.partId],
                        }))
                      }
                      className="flex min-h-[40px] w-full items-center justify-between rounded-xl px-3 text-xs font-semibold"
                      style={{
                        backgroundColor: "var(--bg-surface-2)",
                        color: "var(--accent-cyan)",
                      }}
                    >
                      <span>Xem & Nghe đáp án mẫu Band 95+</span>
                      {refOpen ? (
                        <ChevronUp className="h-4 w-4" />
                      ) : (
                        <ChevronDown className="h-4 w-4" />
                      )}
                    </button>

                    {refOpen && (
                      <div className="mt-2 space-y-2 rounded-xl border p-3 text-xs leading-relaxed" style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-surface-2)" }}>
                        <p className="whitespace-pre-line" style={{ color: "var(--text-primary)" }}>
                          {part.nativeSuggestion}
                        </p>
                        <SpeakButton text={part.nativeSuggestion} label="Nghe đáp án mẫu" />
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Retry / Edit CTA */}
        <button
          type="button"
          onClick={handleResetTest}
          className="flex min-h-[50px] w-full items-center justify-center gap-2 rounded-2xl border text-sm font-bold transition-all active:scale-[0.98]"
          style={{
            backgroundColor: "var(--bg-surface)",
            borderColor: "var(--border-strong)",
            color: "var(--text-primary)",
          }}
        >
          <RotateCcw className="h-4 w-4" />
          <span>Chỉnh sửa bài làm & Thi lại</span>
        </button>
      </div>
    );
  }

  // ===================== ACTIVE TEST FORM VIEW =====================
  return (
    <div className="space-y-4">
      {/* Mode banner */}
      <div className="surface-card flex items-center justify-between gap-3 p-3.5">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <span
              className="h-2 w-2 rounded-full"
              style={{
                backgroundColor: hasAiKey ? "#10b981" : "#06b6d4",
              }}
            />
            <p className="text-xs font-bold">
              {hasAiKey ? "AI Gemini Examiner đang bật" : "Offline Rubric Engine"}
            </p>
          </div>
          <p className="mt-0.5 text-[11px]" style={{ color: "var(--text-muted)" }}>
            Điều kiện Pass Gate: ≥ 80/100 → mở khóa kéo Done {module.jiraKey}
          </p>
        </div>

        {previousAttempts.length > 0 && (
          <button
            type="button"
            onClick={() => setResult(previousAttempts[0])}
            className="shrink-0 rounded-xl border px-2.5 py-2 font-mono text-[11px] font-bold"
            style={{
              backgroundColor: "var(--bg-surface-2)",
              borderColor: "var(--border-subtle)",
              color:
                previousAttempts[0].passed
                  ? "var(--accent-emerald)"
                  : "var(--accent-amber)",
            }}
          >
            Lần gần nhất: {previousAttempts[0].totalScore}đ
          </button>
        )}
      </div>

      {/* Render each test part */}
      {module.testParts.map((part) => (
        <section key={part.id} className="surface-card space-y-3.5 p-4">
          <div className="flex items-start justify-between gap-2">
            <h3 className="text-[15px] font-bold leading-snug">{part.title}</h3>
            <span
              className="shrink-0 rounded-lg px-2.5 py-1 font-mono text-xs font-bold"
              style={{
                backgroundColor: "rgba(6, 182, 212, 0.14)",
                color: "var(--accent-cyan)",
              }}
            >
              {part.maxScore}đ
            </span>
          </div>

          <p className="text-xs leading-relaxed" style={{ color: "var(--text-secondary)" }}>
            {part.instructions}
          </p>

          {part.scenarioContext && (
            <div
              className="rounded-xl border p-3 text-xs leading-relaxed"
              style={{
                backgroundColor: "rgba(16, 185, 129, 0.08)",
                borderColor: "rgba(16, 185, 129, 0.25)",
                color: "var(--text-primary)",
              }}
            >
              {part.scenarioContext}
            </div>
          )}

          {part.codeSnippet && (
            <div className="overflow-hidden rounded-xl border border-slate-700/60 bg-[#0b1120]">
              <div className="flex items-center justify-between border-b border-slate-800 px-3 py-1.5 font-mono text-[11px] text-slate-400">
                <span>{part.codeLanguage || "code"}</span>
                <span>Trượt ngang để xem đủ dòng</span>
              </div>
              <pre className="overflow-x-auto p-3 font-mono text-[12px] leading-relaxed text-emerald-200">
                <code>{part.codeSnippet}</code>
              </pre>
            </div>
          )}

          {/* 1. TRANSLATION TASKS */}
          {part.type === "translation" && part.translations && (
            <div className="space-y-4">
              {part.translations.map((item, idx) => (
                <div key={item.id} className="surface-soft space-y-2.5 p-3.5">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-xs font-semibold leading-relaxed">
                      <span className="mr-1.5 font-mono text-emerald-400">
                        #{idx + 1}
                      </span>
                      {item.vi}
                    </p>
                    {item.hint && (
                      <button
                        type="button"
                        onClick={() => toggleHint(item.id)}
                        aria-label="Xem gợi ý"
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border"
                        style={{
                          borderColor: "var(--border-subtle)",
                          color: "var(--accent-amber)",
                        }}
                      >
                        <HelpCircle className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                  {shownHints[item.id] && item.hint && (
                    <p className="rounded-lg bg-amber-500/10 px-2.5 py-1.5 text-[11px] text-amber-300">
                      💡 Gợi ý: {item.hint}
                    </p>
                  )}
                  <VoiceTextarea
                    value={translations[item.id] || ""}
                    onChange={(v) =>
                      setTranslations((prev) => ({ ...prev, [item.id]: v }))
                    }
                    placeholder="Nhập hoặc bấm Mic đọc câu tiếng Anh của bạn..."
                    rows={2}
                  />
                </div>
              ))}
            </div>
          )}

          {/* 2. WRITING / PR REVIEW / INTERVIEW TASKS */}
          {(part.type === "writing" ||
            part.type === "pr_review" ||
            part.type === "interview") &&
            part.writingPrompts && (
              <div className="space-y-4">
                {part.writingPrompts.map((wp) => (
                  <div key={wp.id} className="surface-soft space-y-2.5 p-3.5">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-xs font-bold text-emerald-400">
                          {wp.label}
                        </p>
                        <p
                          className="mt-1 text-xs leading-relaxed"
                          style={{ color: "var(--text-primary)" }}
                        >
                          {wp.prompt}
                        </p>
                      </div>
                      <SpeakButton text={wp.prompt} compact />
                    </div>

                    <VoiceTextarea
                      value={writings[wp.id] || ""}
                      onChange={(v) =>
                        setWritings((prev) => ({ ...prev, [wp.id]: v }))
                      }
                      placeholder={wp.placeholder}
                      minWords={wp.minWords}
                      maxWords={wp.maxWords}
                      timerSeconds={wp.timerSeconds}
                      rows={part.type === "pr_review" ? 3 : 4}
                    />
                  </div>
                ))}
              </div>
            )}

          {/* 3. INTERACTIVE 3-TURN ROLEPLAY */}
          {part.type === "roleplay" && part.roleplayTurns && (
            <div className="space-y-3">
              {(() => {
                const turns = part.roleplayTurns;
                const replies = roleplayReplies[part.id] || [];
                const dynPrompts = roleplayDynamicPrompts[part.id] || [];
                const visibleCount = Math.min(turns.length, replies.length + 1);
                const allDone = replies.length >= turns.length;

                return (
                  <>
                    <div className="space-y-3">
                      {turns.slice(0, visibleCount).map((turn, idx) => {
                        const messageText = dynPrompts[idx] || turn.message;
                        const userReply = replies[idx];
                        return (
                          <div key={idx} className="space-y-2">
                            {/* Opponent bubble */}
                            <div className="rounded-2xl rounded-tl-sm border p-3.5" style={{ backgroundColor: "var(--bg-surface-2)", borderColor: "var(--border-subtle)" }}>
                              <div className="mb-1.5 flex items-center justify-between gap-2">
                                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-400">
                                  <MessageSquare className="h-3.5 w-3.5" />
                                  Lượt {idx + 1}/{turns.length} · {turn.speaker}
                                </span>
                                <SpeakButton text={messageText} compact />
                              </div>
                              <p className="text-sm leading-relaxed">
                                &ldquo;{messageText}&rdquo;
                              </p>

                              {!userReply && (
                                <div className="mt-2">
                                  <button
                                    type="button"
                                    onClick={() => toggleHint(`${part.id}-${idx}`)}
                                    className="text-[11px] font-semibold text-cyan-400 underline"
                                  >
                                    {shownHints[`${part.id}-${idx}`]
                                      ? "Ẩn chiến thuật trả lời"
                                      : "Xem chiến thuật trả lời lượt này"}
                                  </button>
                                  {shownHints[`${part.id}-${idx}`] && (
                                    <p className="mt-1.5 rounded-lg bg-cyan-500/10 p-2 text-[11px] text-cyan-200">
                                      💡 {turn.hint}
                                    </p>
                                  )}
                                </div>
                              )}
                            </div>

                            {/* User sent bubble */}
                            {userReply && (
                              <div className="ml-6 rounded-2xl rounded-tr-sm border border-emerald-500/30 bg-emerald-500/10 p-3">
                                <p className="mb-1 text-[11px] font-bold text-emerald-400">
                                  Bạn (Senior QA)
                                </p>
                                <p className="text-sm leading-relaxed">
                                  {userReply}
                                </p>
                              </div>
                            )}
                          </div>
                        );
                      })}

                      {roleplayLoading[part.id] && (
                        <div className="flex items-center gap-2 px-2 text-xs text-amber-300">
                          <Loader2 className="h-4 w-4 animate-spin" />
                          <span>Đối tác đang phản hồi lại câu trả lời của bạn...</span>
                        </div>
                      )}
                    </div>

                    {!allDone ? (
                      <div className="space-y-2 pt-1">
                        <VoiceTextarea
                          value={roleplayDrafts[part.id] || ""}
                          onChange={(v) =>
                            setRoleplayDrafts((prev) => ({ ...prev, [part.id]: v }))
                          }
                          placeholder={`Trả lời Lượt ${replies.length + 1}/${turns.length} bằng tiếng Anh (gõ hoặc bấm Mic)...`}
                          minWords={18}
                          rows={3}
                        />
                        <button
                          type="button"
                          disabled={
                            !(roleplayDrafts[part.id] || "").trim() ||
                            roleplayLoading[part.id]
                          }
                          onClick={() => handleSendRoleplayTurn(part)}
                          className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-cyan-500 px-4 text-sm font-bold text-slate-950 transition-all active:scale-[0.98] disabled:opacity-45"
                        >
                          <Send className="h-4 w-4" />
                          <span>
                            Gửi lượt {replies.length + 1}/{turns.length}
                          </span>
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center justify-between rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-2.5 text-xs text-emerald-300">
                        <span>✅ Đã hoàn thành đủ 3 lượt hội thoại!</span>
                        <button
                          type="button"
                          onClick={() =>
                            setRoleplayReplies((prev) => ({ ...prev, [part.id]: [] }))
                          }
                          className="font-semibold underline"
                        >
                          Đóng vai lại
                        </button>
                      </div>
                    )}
                  </>
                );
              })()}
            </div>
          )}

          {/* 4. RAPID-FIRE MCQ */}
          {part.type === "mcq" && part.mcqQuestions && (
            <div className="space-y-3.5">
              {part.mcqQuestions.map((q, qIdx) => {
                const selected = mcqAnswers[q.id];
                return (
                  <div key={q.id} className="surface-soft space-y-2 p-3.5">
                    <p className="text-xs font-semibold leading-relaxed">
                      <span className="mr-1.5 font-mono text-cyan-400">
                        Q{qIdx + 1}.
                      </span>
                      {q.question}
                    </p>
                    <div className="space-y-1.5">
                      {q.options.map((opt, optIdx) => {
                        const isPicked = selected === optIdx;
                        return (
                          <button
                            key={optIdx}
                            type="button"
                            onClick={() =>
                              setMcqAnswers((prev) => ({
                                ...prev,
                                [q.id]: optIdx,
                              }))
                            }
                            className="flex min-h-[46px] w-full items-center gap-2.5 rounded-xl border px-3 py-2 text-left text-xs font-medium transition-all active:scale-[0.99]"
                            style={{
                              backgroundColor: isPicked
                                ? "rgba(16, 185, 129, 0.16)"
                                : "var(--bg-surface)",
                              borderColor: isPicked
                                ? "var(--accent-emerald)"
                                : "var(--border-subtle)",
                              color: isPicked
                                ? "var(--accent-emerald)"
                                : "var(--text-primary)",
                            }}
                          >
                            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border font-mono text-[11px] font-bold" style={{ borderColor: "currentColor" }}>
                              {String.fromCharCode(65 + optIdx)}
                            </span>
                            <span>{opt}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      ))}

      {/* Primary Submit CTA */}
      <button
        type="button"
        disabled={grading}
        onClick={handleSubmitTest}
        className="flex min-h-[54px] w-full items-center justify-center gap-2 rounded-2xl px-4 text-sm font-extrabold text-slate-950 shadow-lg shadow-emerald-500/20 transition-all active:scale-[0.98] disabled:opacity-60"
        style={{
          background: "linear-gradient(135deg, #10b981, #06b6d4)",
        }}
      >
        {grading ? (
          <>
            <Loader2 className="h-5 w-5 animate-spin" />
            <span>
              {hasAiKey
                ? "AI Examiner đang chấm bài..."
                : "Đang chấm điểm theo Rubric..."}
            </span>
          </>
        ) : (
          <>
            <Award className="h-5 w-5" />
            <span>Nộp bài & Chấm điểm Pass Gate (≥ 80/100)</span>
          </>
        )}
      </button>
    </div>
  );
}
