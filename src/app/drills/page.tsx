"use client";

import { useRef, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Code2,
  Eye,
  Mic,
  MicOff,
  Sparkles,
} from "lucide-react";
import { ALL_VINGLISH, ALL_VOCAB, TECH_SYMBOLS } from "@/data";
import { useApp } from "@/context/AppContext";
import { SpeakButton } from "@/components/SpeakButton";
import { startVoiceCapture, VoiceSession } from "@/lib/speech";

type DrillTab = "flashcards" | "vinglish" | "symbols";

const LOG_PRACTICE_LINES = [
  {
    title: "HL7 v2.5.1 ACK Error",
    raw: "MSA|AE|MSG9021|HIPAA_PHI_UNMASKED_SSN_REJECTED",
    spoken:
      "M S A, pipe, A E, pipe, message nine zero two one, pipe, HIPAA underscore PHI underscore unmasked SSN rejected.",
  },
  {
    title: "X12 EDI 837P Subscriber Segment",
    raw: "NM1*IL*1*DOE*JOHN****MI*SUB9876543210~",
    spoken:
      "N M one, asterisk, I L, asterisk, one, asterisk, Doe, asterisk, John, M I, subscriber ID, ending with a tilde.",
  },
  {
    title: "EDI 810 3-Way Match Hold",
    raw: "POST /api/edi/810/match -> 422 HELD_PRICE_VARIANCE",
    spoken:
      "Post, forward slash api slash edi slash eight ten slash match, returned four twenty two, held underscore price underscore variance.",
  },
];

function computeWordMatchPct(target: string, spoken: string): number {
  const clean = (s: string) =>
    s
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, " ")
      .split(/\s+/)
      .filter((w) => w.length > 1);
  const tWords = clean(target);
  const sSet = new Set(clean(spoken));
  if (tWords.length === 0) return 0;
  const hits = tWords.filter((w) => sSet.has(w)).length;
  return Math.round((hits / tWords.length) * 100);
}

export default function DrillsPage() {
  const { progress, toggleVocabMastered } = useApp();
  const [drillTab, setDrillTab] = useState<DrillTab>("flashcards");

  // Flashcard state
  const [cardIdx, setCardIdx] = useState(0);
  const [recording, setRecording] = useState(false);
  const [spokenText, setSpokenText] = useState("");
  const [micError, setMicError] = useState<string | null>(null);
  const sessionRef = useRef<VoiceSession | null>(null);

  // Vinglish flip state
  const [revealedVinglish, setRevealedVinglish] = useState<Record<string, boolean>>({});

  const currentCard = ALL_VOCAB[cardIdx % ALL_VOCAB.length];
  const isMastered = progress.masteredVocabIds.includes(currentCard.id);
  const shadowTarget = currentCard.example;
  const matchScore = spokenText ? computeWordMatchPct(shadowTarget, spokenText) : null;

  const stopMic = () => {
    sessionRef.current?.stop();
    sessionRef.current = null;
    setRecording(false);
  };

  const handleToggleShadowMic = () => {
    setMicError(null);
    if (recording) {
      stopMic();
      return;
    }
    setSpokenText("");
    const session = startVoiceCapture({
      onTranscript: (finalChunk, interim) => {
        const text = [finalChunk, interim].filter(Boolean).join(" ").trim();
        if (text) {
          setSpokenText((prev) =>
            finalChunk ? `${prev ? prev + " " : ""}${finalChunk}` : text
          );
        }
      },
      onError: (msg) => {
        setMicError(msg);
        setRecording(false);
      },
      onEnd: () => setRecording(false),
    });
    if (session) {
      sessionRef.current = session;
      setRecording(true);
    }
  };

  const goCard = (delta: number) => {
    stopMic();
    setSpokenText("");
    setMicError(null);
    setCardIdx((prev) => (prev + delta + ALL_VOCAB.length) % ALL_VOCAB.length);
  };

  return (
    <div className="space-y-4 px-4 pt-4">
      <header>
        <h1 className="text-lg font-extrabold tracking-tight">
          Luyện nói nhanh (3–5 phút)
        </h1>
        <p className="mt-0.5 text-xs" style={{ color: "var(--text-muted)" }}>
          Shadowing Mic · Diệt Vinglish · Đọc nhanh ký tự HL7/EDI
        </p>
      </header>

      {/* Segmented Tabs */}
      <div
        className="grid grid-cols-3 gap-1 rounded-2xl border p-1"
        style={{
          backgroundColor: "var(--bg-surface)",
          borderColor: "var(--border-subtle)",
        }}
      >
        {[
          { id: "flashcards" as DrillTab, label: "Shadow Mic", icon: Mic },
          { id: "vinglish" as DrillTab, label: "Diệt Vinglish", icon: AlertTriangle },
          { id: "symbols" as DrillTab, label: "Ký tự & Log", icon: Code2 },
        ].map((t) => {
          const active = drillTab === t.id;
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                stopMic();
                setDrillTab(t.id);
              }}
              className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl text-xs font-bold transition-all active:scale-95"
              style={{
                backgroundColor: active ? "var(--bg-surface-2)" : "transparent",
                color: active ? "var(--accent-emerald)" : "var(--text-muted)",
              }}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* DRILL 1: FLASHCARD & MIC SHADOWING */}
      {drillTab === "flashcards" && (
        <div className="space-y-3">
          <div className="flex items-center justify-between px-1 text-xs">
            <span className="font-mono font-bold text-cyan-400">
              Thẻ {cardIdx + 1} / {ALL_VOCAB.length} · {currentCard.moduleId} ({currentCard.jiraKey})
            </span>
            <span style={{ color: "var(--text-muted)" }}>
              Đã thuộc: {progress.masteredVocabIds.length}/{ALL_VOCAB.length}
            </span>
          </div>

          <div className="surface-card space-y-4 p-5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="rounded-md bg-emerald-500/15 px-2 py-0.5 font-mono text-[10px] font-bold text-emerald-300">
                  {currentCard.category}
                </span>
                <h2 className="mt-2 font-mono text-xl font-extrabold text-cyan-300">
                  {currentCard.term}
                </h2>
                {currentCard.ipa && (
                  <p className="mt-0.5 font-mono text-xs" style={{ color: "var(--text-muted)" }}>
                    {currentCard.ipa}
                  </p>
                )}
              </div>

              <button
                type="button"
                onClick={() => toggleVocabMastered(currentCard.id)}
                className="flex min-h-[40px] items-center gap-1 rounded-xl border px-3 text-xs font-bold transition-all active:scale-95"
                style={{
                  backgroundColor: isMastered
                    ? "rgba(16, 185, 129, 0.16)"
                    : "var(--bg-surface-2)",
                  borderColor: isMastered
                    ? "var(--accent-emerald)"
                    : "var(--border-subtle)",
                  color: isMastered ? "#34d399" : "var(--text-muted)",
                }}
              >
                <CheckCircle2 className="h-4 w-4" />
                <span>{isMastered ? "Đã thuộc" : "Đánh dấu"}</span>
              </button>
            </div>

            <p className="text-sm font-medium leading-relaxed">
              {currentCard.viMeaning}
            </p>

            <div
              className="space-y-2.5 rounded-2xl border p-3.5"
              style={{
                backgroundColor: "var(--bg-surface-2)",
                borderColor: "var(--border-subtle)",
              }}
            >
              <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-400">
                Câu mẫu để Shadow (nghe rồi đọc lại):
              </p>
              <p className="text-sm leading-relaxed">
                &ldquo;{currentCard.example}&rdquo;
              </p>
              <div className="flex flex-wrap gap-2">
                <SpeakButton text={currentCard.example} label="Nghe 1.0x" rateOverride={1.0} />
                <SpeakButton text={currentCard.example} label="Chậm 0.8x" rateOverride={0.8} />
              </div>
            </div>

            {/* Mic Shadowing checker */}
            <div className="space-y-2">
              <button
                type="button"
                onClick={handleToggleShadowMic}
                className="flex min-h-[50px] w-full items-center justify-center gap-2 rounded-2xl text-sm font-extrabold transition-all active:scale-[0.98]"
                style={{
                  background: recording
                    ? "linear-gradient(135deg, #f43f5e, #fb7185)"
                    : "linear-gradient(135deg, #10b981, #06b6d4)",
                  color: "#042f2e",
                }}
              >
                {recording ? (
                  <>
                    <MicOff className="h-5 w-5 animate-pulse" />
                    <span>Dừng đọc Shadow</span>
                  </>
                ) : (
                  <>
                    <Mic className="h-5 w-5" />
                    <span>Bấm Mic đọc nhại câu mẫu</span>
                  </>
                )}
              </button>

              {micError && <p className="text-xs text-rose-400">{micError}</p>}

              {spokenText && (
                <div className="surface-soft space-y-1.5 p-3 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-bold" style={{ color: "var(--text-secondary)" }}>
                      Mic nghe được:
                    </span>
                    {matchScore !== null && (
                      <span
                        className="rounded-md px-2 py-0.5 font-mono font-extrabold"
                        style={{
                          backgroundColor:
                            matchScore >= 75
                              ? "rgba(16, 185, 129, 0.16)"
                              : "rgba(245, 158, 11, 0.16)",
                          color: matchScore >= 75 ? "#34d399" : "#fbbf24",
                        }}
                      >
                        Khớp {matchScore}%
                      </span>
                    )}
                  </div>
                  <p className="italic">&ldquo;{spokenText}&rdquo;</p>
                </div>
              )}
            </div>
          </div>

          {/* Prev / Next big thumb buttons */}
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => goCard(-1)}
              className="flex min-h-[48px] items-center justify-center gap-1.5 rounded-2xl border text-xs font-bold transition-all active:scale-95"
              style={{
                backgroundColor: "var(--bg-surface)",
                borderColor: "var(--border-subtle)",
              }}
            >
              <ChevronLeft className="h-4 w-4" />
              <span>Thẻ trước</span>
            </button>
            <button
              type="button"
              onClick={() => goCard(1)}
              className="flex min-h-[48px] items-center justify-center gap-1.5 rounded-2xl border text-xs font-bold transition-all active:scale-95"
              style={{
                backgroundColor: "var(--bg-surface)",
                borderColor: "var(--border-strong)",
                color: "var(--accent-emerald)",
              }}
            >
              <span>Thẻ tiếp theo</span>
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* DRILL 2: VINGLISH REHAB FLIP DECK */}
      {drillTab === "vinglish" && (
        <div className="space-y-3">
          <p className="px-1 text-xs" style={{ color: "var(--text-secondary)" }}>
            Tự nhẩm sửa câu Vinglish trước trong đầu, rồi chạm để lật đáp án chuẩn Native & nghe phát âm!
          </p>
          {ALL_VINGLISH.map((item) => {
            const revealed = Boolean(revealedVinglish[item.id]);
            return (
              <div key={item.id} className="surface-card space-y-2.5 p-4">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[11px] font-bold text-amber-400">
                    {item.moduleId} · {item.jiraKey}
                  </span>
                  <span className="text-[11px] text-rose-400">Vinglish</span>
                </div>

                <p className="text-sm font-semibold text-rose-300">
                  ❌ &ldquo;{item.vinglish}&rdquo;
                </p>

                {!revealed ? (
                  <button
                    type="button"
                    onClick={() =>
                      setRevealedVinglish((prev) => ({ ...prev, [item.id]: true }))
                    }
                    className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border text-xs font-bold transition-all active:scale-95"
                    style={{
                      backgroundColor: "var(--bg-surface-2)",
                      borderColor: "var(--border-subtle)",
                      color: "var(--accent-cyan)",
                    }}
                  >
                    <Eye className="h-4 w-4" />
                    <span>Lật xem câu chuẩn Native</span>
                  </button>
                ) : (
                  <div className="space-y-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-bold text-emerald-300">
                        ✅ &ldquo;{item.native}&rdquo;
                      </p>
                      <SpeakButton text={item.native} compact />
                    </div>
                    <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
                      💡 {item.why}
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* DRILL 3: SYMBOL & LOG SPEED READ */}
      {drillTab === "symbols" && (
        <div className="space-y-4">
          <section className="space-y-2">
            <h2 className="px-1 text-xs font-bold uppercase tracking-wider text-cyan-400">
              10 Ký tự hay gặp khi share màn hình debug (ENG-03)
            </h2>
            <div className="grid grid-cols-2 gap-2.5">
              {TECH_SYMBOLS.map((sym) => (
                <div
                  key={sym.symbol}
                  className="surface-card flex flex-col justify-between gap-2 p-3.5"
                >
                  <div className="flex items-start justify-between gap-1">
                    <span className="flex h-11 min-w-[44px] items-center justify-center rounded-xl bg-cyan-500/15 px-2 font-mono text-lg font-extrabold text-cyan-300">
                      {sym.symbol}
                    </span>
                    <SpeakButton
                      text={`${sym.spoken}. ${sym.exampleSpoken}`}
                      compact
                    />
                  </div>
                  <div>
                    <p className="text-sm font-extrabold">{sym.spoken}</p>
                    <p className="font-mono text-[11px]" style={{ color: "var(--text-muted)" }}>
                      {sym.ipa}
                    </p>
                    <p className="mt-1 text-[11px] leading-snug" style={{ color: "var(--text-secondary)" }}>
                      {sym.usage}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="space-y-2.5">
            <h2 className="flex items-center gap-1.5 px-1 text-xs font-bold uppercase tracking-wider text-emerald-400">
              <Sparkles className="h-4 w-4" />
              <span>Luyện đọc Log HL7 & EDI thành tiếng</span>
            </h2>
            {LOG_PRACTICE_LINES.map((line) => (
              <div key={line.title} className="surface-card space-y-2 p-4">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-bold text-emerald-400">{line.title}</p>
                  <SpeakButton text={line.spoken} label="Nghe đọc" />
                </div>
                <pre className="overflow-x-auto rounded-xl bg-[#0b1120] p-2.5 font-mono text-[11px] text-emerald-200">
                  <code>{line.raw}</code>
                </pre>
                <p className="text-xs italic" style={{ color: "var(--text-muted)" }}>
                  Cách đọc: &ldquo;{line.spoken}&rdquo;
                </p>
              </div>
            ))}
          </section>
        </div>
      )}
    </div>
  );
}
