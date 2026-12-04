"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  Bot,
  Eye,
  EyeOff,
  HelpCircle,
  Loader2,
  Mic,
  MicOff,
  RotateCcw,
  Send,
  Sparkles,
  Square,
  Volume2,
  VolumeX,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import {
  SpeechLang,
  speakText,
  startVoiceCapture,
  stopSpeaking,
  VoiceSession,
} from "@/lib/speech";
import type { CoachReplyPayload } from "@/app/api/ai/coach/route";

interface ScenarioMeta {
  id: string;
  label: string;
  badge: string;
  opening: CoachReplyPayload;
}

const SCENARIOS: ScenarioMeta[] = [
  {
    id: "free-talk",
    label: "Gia sư tự do",
    badge: "EN ↔ VI",
    opening: {
      englishReply:
        "Hey Bao! Ready for a quick English warm-up? Tell me one thing you tested or worked on recently, and if you ever get stuck, just ask me in Vietnamese!",
      vietnameseExplain:
        "Chào Bảo! Sẵn sàng khởi động tiếng Anh chưa? Hãy kể 1 việc bạn vừa test/làm gần đây bằng tiếng Anh — bất cứ lúc nào không hiểu hay bí từ, cứ hỏi thẳng bằng tiếng Việt mình sẽ giải thích chi tiết nhé!",
      correction: null,
      vocabHighlight: [
        { term: "warm-up", ipa: "/ˈwɔːrm.ʌp/", vi: "khởi động nhẹ trước khi vào bài" },
        { term: "get stuck", ipa: "/ɡet stʌk/", vi: "bị bí từ / khựng lại" },
      ],
      suggestedReplies: [
        "Yesterday, I finished API regression for the EDI 837 module with a 100% pass rate.",
        "Hôm nay tôi muốn luyện nói Daily Stand-up, bạn sửa lỗi giúp tôi nhé!",
      ],
    },
  },
  {
    id: "standup-kan20",
    label: "Daily Stand-up",
    badge: "KAN-20",
    opening: {
      englishReply:
        "Good morning Bao! It's your turn for Daily Stand-up. What did you wrap up yesterday, what's on your plate today, and do you have any blockers?",
      vietnameseExplain:
        "Chào buổi sáng Bảo! Đến lượt bạn báo cáo Daily Stand-up rồi: hôm qua bạn hoàn thành gì ('wrap up'), hôm nay làm gì ('on your plate'), và có bị block gì không?",
      correction: null,
      vocabHighlight: [
        { term: "wrap up", ipa: "/ræp ʌp/", vi: "hoàn tất / chốt xong việc" },
        { term: "on your plate", ipa: "/ɑːn jʊr pleɪt/", vi: "việc nằm trong kế hoạch hôm nay" },
      ],
      suggestedReplies: [
        "Yesterday I completed EDI 850/810 testing. Today I'll run XSS and IDOR checks, but I'm blocked by missing Tenant B credentials.",
        "Giải thích giúp tôi cụm 'on your plate' dùng trong cuộc họp thế nào?",
      ],
    },
  },
  {
    id: "triage-kan21",
    label: "Bug Triage",
    badge: "KAN-21",
    opening: {
      englishReply:
        "Hey Bao, I looked at your NM109 truncation bug ticket, but honestly it works fine on my local machine. Are you sure it's not a bad test payload on staging?",
      vietnameseExplain:
        "Này Bảo, mình xem ticket lỗi cắt chuỗi NM109 rồi nhưng chạy trên máy local của mình vẫn bình thường. Bạn có chắc không phải do dữ liệu test trên staging bị lỗi không?",
      correction: null,
      vocabHighlight: [
        { term: "truncation", ipa: "/trʌŋˈkeɪ.ʃən/", vi: "lỗi bị cắt xén ký tự" },
        { term: "consistently reproducible", vi: "tái hiện được ổn định 100%" },
      ],
      suggestedReplies: [
        "I can reproduce it consistently on staging. I've attached the Playwright trace and HAR log — happy to hop on a quick 5-minute huddle.",
        "Tôi muốn phản bác lịch sự rằng đã đính kèm log thì nói tiếng Anh thế nào?",
      ],
    },
  },
  {
    id: "api-edi-kan22",
    label: "API & HL7/EDI",
    badge: "KAN-22",
    opening: {
      englishReply:
        "Hey Bao, I'm sharing my screen on the staging logs. I see MSA pipe AE with HIPAA unmasked SSN rejected — can you walk me through what went wrong?",
      vietnameseExplain:
        "Bảo ơi, mình đang share màn hình log staging. Thấy mã MSA|AE báo lỗi HIPAA_PHI_UNMASKED_SSN_REJECTED — bạn giải thích giúp mình chuyện gì vừa xảy ra được không?",
      correction: null,
      vocabHighlight: [
        { term: "walk me through", vi: "giải thích từng bước cho mình nghe" },
        { term: "pipe (|)", ipa: "/paɪp/", vi: "ký tự phân tách trường trong HL7" },
      ],
      suggestedReplies: [
        "MSA pipe AE means Application Error — an unmasked Social Security Number leaked into the HL7 payload, violating HIPAA Safe-Harbor masking rules.",
        "Giải thích lại sự khác nhau giữa HTTP 401/403 và 400/422 bằng tiếng Việt giúp tôi!",
      ],
    },
  },
  {
    id: "security-kan24",
    label: "Security Go/No-Go",
    badge: "KAN-24",
    opening: {
      englishReply:
        "Bao, our functional tests are all green and the client wants us live tonight. Trivy flagged one High alert, but can we ship now and patch it on Monday?",
      vietnameseExplain:
        "Bảo ơi, test chức năng xanh hết rồi và khách muốn release tối nay. Trivy có báo 1 lỗi High, liệu mình release trước rồi thứ Hai vá có được không?",
      correction: null,
      vocabHighlight: [
        { term: "No-Go recommendation", vi: "khuyến nghị dừng chưa cho release" },
        { term: "blast radius", vi: "phạm vi thiệt hại nếu bị khai thác" },
      ],
      suggestedReplies: [
        "My recommendation is a No-Go until the High alert is patched and re-verified, because it poses a HIPAA compliance risk over the weekend.",
        "Cách nói 'không nên release nhưng vẫn giữ thiện chí với PM' bằng tiếng Anh thế nào?",
      ],
    },
  },
  {
    id: "interview-kan27",
    label: "Mock Interview",
    badge: "KAN-27",
    opening: {
      englishReply:
        "Hi Bao, thanks for joining today! To kick things off, could you give me a 90-second overview of your Healthcare QA background and your Playwright automation work?",
      vietnameseExplain:
        "Chào Bảo, cảm ơn bạn đã tham gia phỏng vấn! Để mở đầu ('kick things off'), bạn giới thiệu trong 90 giây về kinh nghiệm Healthcare QA và hệ thống Playwright automation của bạn nhé.",
      correction: null,
      vocabHighlight: [
        { term: "kick things off", vi: "mở đầu / bắt đầu buổi họp" },
        { term: "quantifiable impact", vi: "tác động đo lường được bằng con số" },
      ],
      suggestedReplies: [
        "Sure! I'm Bao, a Senior Healthcare QA Engineer with 5 years in HL7/EDI validation, now focused on Playwright POM, Postman v3, and DevSecOps gates.",
        "Hướng dẫn tôi cách mở đầu 90s Pitch sao cho tự nhiên, không bị kiểu học thuộc lòng!",
      ],
    },
  },
];

interface ChatMessage {
  id: string;
  role: "user" | "coach";
  userText?: string;
  coach?: CoachReplyPayload;
  timestamp: string;
}

const STORAGE_PREFIX = "qa_speak_coach_v1_";

function makeInitialMessages(scenario: ScenarioMeta): ChatMessage[] {
  return [
    {
      id: `init-${scenario.id}`,
      role: "coach",
      coach: scenario.opening,
      timestamp: new Date().toISOString(),
    },
  ];
}

export default function CoachPage() {
  const { settings, effectiveHasAi, addStudyMinutes } = useApp();

  const [scenarioId, setScenarioId] = useState<string>("free-talk");
  const [messages, setMessages] = useState<ChatMessage[]>(() =>
    makeInitialMessages(SCENARIOS[0])
  );
  const [inputText, setInputText] = useState("");
  const [micLang, setMicLang] = useState<SpeechLang>("en-US");
  const [autoSpeak, setAutoSpeak] = useState(true);
  const [showViAlways, setShowViAlways] = useState(true);
  const [slowMode, setSlowMode] = useState(false);

  const [recording, setRecording] = useState(false);
  const [interim, setInterim] = useState("");
  const [micError, setMicError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [revealedViIds, setRevealedViIds] = useState<Record<string, boolean>>({});

  const sessionRef = useRef<VoiceSession | null>(null);
  const inputRef = useRef(inputText);
  inputRef.current = inputText;
  const scrollEndRef = useRef<HTMLDivElement | null>(null);

  const activeScenario =
    SCENARIOS.find((s) => s.id === scenarioId) || SCENARIOS[0];
  const speechRate = slowMode ? 0.8 : settings.speechRate;

  // Load saved chat for selected scenario
  useEffect(() => {
    stopSpeaking();
    setSpeakingId(null);
    setApiError(null);
    try {
      const raw = window.localStorage.getItem(STORAGE_PREFIX + scenarioId);
      if (raw) {
        const parsed = JSON.parse(raw) as ChatMessage[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          setMessages(parsed);
          return;
        }
      }
    } catch {
      // ignore
    }
    setMessages(makeInitialMessages(activeScenario));
  }, [scenarioId, activeScenario]);

  // Persist messages per scenario & auto scroll
  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_PREFIX + scenarioId,
        JSON.stringify(messages.slice(-24))
      );
    } catch {
      // ignore
    }
    if (messages.length > 1) {
      scrollEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, scenarioId]);

  useEffect(() => {
    return () => {
      sessionRef.current?.stop();
      stopSpeaking();
    };
  }, []);

  const handlePlayVoice = (id: string, text: string, lang: SpeechLang = "en-US") => {
    if (speakingId === id) {
      stopSpeaking();
      setSpeakingId(null);
      return;
    }
    setSpeakingId(id);
    speakText(text, {
      lang,
      rate: lang === "vi-VN" ? 1.0 : speechRate,
      onEnd: () => setSpeakingId((cur) => (cur === id ? null : cur)),
    });
  };

  const stopRecording = () => {
    sessionRef.current?.stop();
    sessionRef.current = null;
    setRecording(false);
    setInterim("");
  };

  const toggleMic = () => {
    setMicError(null);
    if (recording) {
      stopRecording();
      return;
    }
    stopSpeaking();
    setSpeakingId(null);

    const session = startVoiceCapture({
      lang: micLang,
      continuous: true,
      onTranscript: (finalChunk, interimText) => {
        if (finalChunk) {
          const cur = inputRef.current.trim();
          setInputText(cur ? `${cur} ${finalChunk}` : finalChunk);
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
    }
  };

  const sendMessage = async (overrideText?: string) => {
    const text = (overrideText ?? inputText).trim();
    if (!text || sending) return;

    stopRecording();
    stopSpeaking();
    setSpeakingId(null);
    setApiError(null);
    setInputText("");

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      userText: text,
      timestamp: new Date().toISOString(),
    };

    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    setSending(true);

    try {
      const historyPayload = nextMessages.slice(-14).map((m) => ({
        role: m.role,
        text:
          m.role === "user"
            ? m.userText || ""
            : `${m.coach?.englishReply || ""} [VI: ${m.coach?.vietnameseExplain || ""}]`,
      }));

      const res = await fetch("/api/ai/coach", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          apiKey: settings.geminiApiKey,
          model: settings.geminiModel,
          scenarioId,
          explainLevel: showViAlways ? "always" : "when-needed",
          userMessage: text,
          history: historyPayload.slice(0, -1),
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.ok || !data.reply) {
        setApiError(data.error || "Không nhận được phản hồi từ AI Gia sư.");
        return;
      }

      const coachMsgId = `c-${Date.now()}`;
      const coachMsg: ChatMessage = {
        id: coachMsgId,
        role: "coach",
        coach: data.reply as CoachReplyPayload,
        timestamp: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, coachMsg]);
      addStudyMinutes(1);

      if (autoSpeak && data.reply.englishReply) {
        handlePlayVoice(`${coachMsgId}-en`, data.reply.englishReply, "en-US");
      }
    } catch {
      setApiError("Lỗi kết nối mạng khi gửi tin nhắn tới AI Gia sư.");
    } finally {
      setSending(false);
    }
  };

  const handleResetChat = () => {
    stopSpeaking();
    stopRecording();
    setSpeakingId(null);
    setApiError(null);
    const fresh = makeInitialMessages(activeScenario);
    setMessages(fresh);
    try {
      window.localStorage.removeItem(STORAGE_PREFIX + scenarioId);
    } catch {
      // ignore
    }
  };

  const latestCoachMsg = [...messages].reverse().find((m) => m.role === "coach");

  return (
    <div className="flex min-h-[calc(100dvh-5.5rem)] flex-col px-3.5 pt-3">
      {/* Header */}
      <header className="mb-2.5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-400 to-cyan-500 text-slate-950">
            <Bot className="h-5 w-5" />
          </span>
          <div>
            <h1 className="text-base font-extrabold leading-tight">
              AI Gia sư Song ngữ
            </h1>
            <p className="text-[11px]" style={{ color: "var(--text-muted)" }}>
              Nói EN ↔ Hỏi & giải thích bằng tiếng Việt
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setSlowMode((s) => !s)}
            className="min-h-[36px] rounded-xl border px-2 font-mono text-[11px] font-bold transition-all active:scale-95"
            style={{
              backgroundColor: slowMode
                ? "rgba(245, 158, 11, 0.16)"
                : "var(--bg-surface)",
              borderColor: slowMode
                ? "var(--accent-amber)"
                : "var(--border-subtle)",
              color: slowMode ? "#fbbf24" : "var(--text-secondary)",
            }}
            title="Chỉnh tốc độ giọng đọc AI"
          >
            {slowMode ? "0.8x" : "1.0x"}
          </button>

          <button
            type="button"
            onClick={() => {
              if (autoSpeak) {
                stopSpeaking();
                setSpeakingId(null);
              }
              setAutoSpeak((v) => !v);
            }}
            aria-label={autoSpeak ? "Tắt tự đọc" : "Bật tự đọc"}
            className="flex h-9 w-9 items-center justify-center rounded-xl border transition-all active:scale-95"
            style={{
              backgroundColor: autoSpeak
                ? "rgba(16, 185, 129, 0.16)"
                : "var(--bg-surface)",
              borderColor: autoSpeak
                ? "var(--accent-emerald)"
                : "var(--border-subtle)",
              color: autoSpeak ? "#34d399" : "var(--text-muted)",
            }}
          >
            {autoSpeak ? (
              <Volume2 className="h-4 w-4" />
            ) : (
              <VolumeX className="h-4 w-4" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setShowViAlways((v) => !v)}
            aria-label="Hiện hoặc ẩn dịch tiếng Việt tự động"
            title={showViAlways ? "Đang hiện giải thích VI" : "Đang ẩn dịch VI (bấm xem khi cần)"}
            className="flex h-9 w-9 items-center justify-center rounded-xl border transition-all active:scale-95"
            style={{
              backgroundColor: showViAlways
                ? "rgba(6, 182, 212, 0.15)"
                : "var(--bg-surface)",
              borderColor: showViAlways
                ? "var(--accent-cyan)"
                : "var(--border-subtle)",
              color: showViAlways ? "var(--accent-cyan)" : "var(--text-muted)",
            }}
          >
            {showViAlways ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={handleResetChat}
            aria-label="Hội thoại mới"
            title="Bắt đầu hội thoại mới"
            className="flex h-9 w-9 items-center justify-center rounded-xl border transition-all active:scale-95"
            style={{
              backgroundColor: "var(--bg-surface)",
              borderColor: "var(--border-subtle)",
              color: "var(--text-muted)",
            }}
          >
            <RotateCcw className="h-4 w-4" />
          </button>
        </div>
      </header>

      {/* Scenario Selector Chips */}
      <div className="mb-3 flex gap-1.5 overflow-x-auto pb-1">
        {SCENARIOS.map((sc) => {
          const active = sc.id === scenarioId;
          return (
            <button
              key={sc.id}
              type="button"
              onClick={() => setScenarioId(sc.id)}
              className="flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-xl border px-3 text-xs font-bold transition-all active:scale-95"
              style={{
                backgroundColor: active
                  ? "rgba(16, 185, 129, 0.18)"
                  : "var(--bg-surface)",
                borderColor: active
                  ? "var(--accent-emerald)"
                  : "var(--border-subtle)",
                color: active ? "#34d399" : "var(--text-secondary)",
              }}
            >
              <span>{sc.label}</span>
              <span className="font-mono text-[10px] opacity-75">{sc.badge}</span>
            </button>
          );
        })}
      </div>

      {/* Warning if no Gemini key detected */}
      {!effectiveHasAi && (
        <div className="mb-3 flex items-start justify-between gap-2 rounded-2xl border border-amber-500/35 bg-amber-500/10 p-3 text-xs text-amber-200">
          <div className="flex items-start gap-2">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
            <span>
              Cần có <code>GEMINI_API_KEY</code> (trong Cài đặt hoặc Vercel) để nói chuyện với AI Gia sư.
            </span>
          </div>
          <Link
            href="/settings"
            className="shrink-0 rounded-lg bg-amber-400 px-2.5 py-1 font-bold text-slate-950"
          >
            Cài đặt
          </Link>
        </div>
      )}

      {/* Chat Messages Feed */}
      <div className="flex-1 space-y-3 pb-44">
        {messages.map((msg) => {
          if (msg.role === "user") {
            return (
              <div key={msg.id} className="flex justify-end">
                <div className="max-w-[86%] rounded-2xl rounded-tr-sm border border-emerald-500/35 bg-emerald-500/15 px-3.5 py-2.5 text-sm leading-relaxed">
                  {msg.userText}
                </div>
              </div>
            );
          }

          const c = msg.coach!;
          const viOpen = showViAlways || Boolean(revealedViIds[msg.id]);
          const isSpeakingEn = speakingId === `${msg.id}-en`;
          const isSpeakingVi = speakingId === `${msg.id}-vi`;

          return (
            <div key={msg.id} className="space-y-2">
              {/* Grammar / Vinglish Correction Card (if AI spotted something to improve) */}
              {c.correction && (
                <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs">
                  <div className="mb-1 flex items-center justify-between gap-2">
                    <span className="flex items-center gap-1 font-bold text-amber-300">
                      <Sparkles className="h-3.5 w-3.5" />
                      Gợi ý nói tự nhiên hơn
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        handlePlayVoice(
                          `${msg.id}-fix`,
                          c.correction!.better,
                          "en-US"
                        )
                      }
                      className="inline-flex items-center gap-1 rounded-lg bg-amber-400/20 px-2 py-1 text-[11px] font-bold text-amber-200"
                    >
                      {speakingId === `${msg.id}-fix` ? (
                        <Square className="h-3 w-3 fill-current" />
                      ) : (
                        <Volume2 className="h-3 w-3" />
                      )}
                      <span>Nghe câu chuẩn</span>
                    </button>
                  </div>
                  <p className="text-rose-300 line-through">
                    ❌ {c.correction.original}
                  </p>
                  <p className="mt-0.5 font-semibold text-emerald-300">
                    ✅ {c.correction.better}
                  </p>
                  {c.correction.tipVi && (
                    <p className="mt-1 text-[11px]" style={{ color: "var(--text-secondary)" }}>
                      💡 {c.correction.tipVi}
                    </p>
                  )}
                </div>
              )}

              {/* Coach Main Bilingual Bubble */}
              <div className="surface-card space-y-2.5 rounded-tl-sm p-3.5">
                {/* English Spoken Reply */}
                <div className="flex items-start justify-between gap-2.5">
                  <p className="text-[15px] font-medium leading-relaxed">
                    {c.englishReply}
                  </p>
                  <button
                    type="button"
                    onClick={() =>
                      handlePlayVoice(`${msg.id}-en`, c.englishReply, "en-US")
                    }
                    aria-label="Nghe tiếng Anh"
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border transition-all active:scale-95"
                    style={{
                      backgroundColor: isSpeakingEn
                        ? "rgba(16, 185, 129, 0.2)"
                        : "var(--bg-surface-2)",
                      borderColor: isSpeakingEn
                        ? "var(--accent-emerald)"
                        : "var(--border-subtle)",
                      color: isSpeakingEn ? "#34d399" : "var(--text-primary)",
                    }}
                  >
                    {isSpeakingEn ? (
                      <Square className="h-4 w-4 fill-current" />
                    ) : (
                      <Volume2 className="h-4 w-4" />
                    )}
                  </button>
                </div>

                {/* Vietnamese Translation / Explanation */}
                {c.vietnameseExplain && (
                  <div>
                    {!viOpen ? (
                      <button
                        type="button"
                        onClick={() =>
                          setRevealedViIds((prev) => ({
                            ...prev,
                            [msg.id]: true,
                          }))
                        }
                        className="inline-flex items-center gap-1 text-xs font-semibold text-cyan-400 underline"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        <span>Xem giải thích tiếng Việt</span>
                      </button>
                    ) : (
                      <div
                        className="flex items-start justify-between gap-2 rounded-xl border p-2.5 text-xs leading-relaxed"
                        style={{
                          backgroundColor: "var(--bg-surface-2)",
                          borderColor: "var(--border-subtle)",
                          color: "var(--text-secondary)",
                        }}
                      >
                        <div>
                          <span className="mr-1 font-bold text-cyan-400">
                            🇻🇳 Giải thích:
                          </span>
                          <span>{c.vietnameseExplain}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            handlePlayVoice(
                              `${msg.id}-vi`,
                              c.vietnameseExplain,
                              "vi-VN"
                            )
                          }
                          aria-label="Nghe giải thích tiếng Việt"
                          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border"
                          style={{
                            borderColor: isSpeakingVi
                              ? "var(--accent-cyan)"
                              : "var(--border-subtle)",
                            color: isSpeakingVi
                              ? "var(--accent-cyan)"
                              : "var(--text-muted)",
                          }}
                        >
                          {isSpeakingVi ? (
                            <Square className="h-3 w-3 fill-current" />
                          ) : (
                            <Volume2 className="h-3.5 w-3.5" />
                          )}
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {/* Vocab Highlights */}
                {c.vocabHighlight.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-0.5">
                    {c.vocabHighlight.map((v, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() =>
                          handlePlayVoice(`${msg.id}-v-${idx}`, v.term, "en-US")
                        }
                        className="inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] transition-all active:scale-95"
                        style={{
                          backgroundColor: "rgba(6, 182, 212, 0.08)",
                          borderColor: "rgba(6, 182, 212, 0.25)",
                        }}
                      >
                        <Volume2 className="h-3 w-3 text-cyan-400" />
                        <span className="font-mono font-bold text-cyan-300">
                          {v.term}
                        </span>
                        <span style={{ color: "var(--text-muted)" }}>
                          · {v.vi}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {sending && (
          <div className="surface-card inline-flex items-center gap-2 rounded-tl-sm px-3.5 py-2.5 text-xs text-emerald-300">
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>AI Gia sư đang suy nghĩ & chuẩn bị giải thích...</span>
          </div>
        )}

        {apiError && (
          <div className="rounded-xl border border-rose-500/35 bg-rose-500/10 p-3 text-xs font-medium text-rose-300">
            {apiError}
          </div>
        )}

        {/* Quick Suggested Replies from the latest Coach message */}
        {!sending && latestCoachMsg?.coach?.suggestedReplies?.length ? (
          <div className="space-y-1.5 pt-1">
            <p className="px-1 text-[11px] font-semibold" style={{ color: "var(--text-muted)" }}>
              Gợi ý trả lời nhanh (chạm để gửi):
            </p>
            <div className="flex flex-wrap gap-1.5">
              {latestCoachMsg.coach.suggestedReplies.map((s, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => void sendMessage(s)}
                  className="rounded-xl border px-3 py-2 text-left text-xs leading-snug transition-all active:scale-[0.98]"
                  style={{
                    backgroundColor: "var(--bg-surface)",
                    borderColor: "var(--border-strong)",
                    color: "var(--text-secondary)",
                  }}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        ) : null}

        <div ref={scrollEndRef} />
      </div>

      {/* Fixed Voice + Text Composer Dock (right above BottomNav) */}
      <div
        className="fixed left-1/2 z-30 w-full max-w-[480px] -translate-x-1/2 border-t px-3 pb-2.5 pt-2 backdrop-blur-xl"
        style={{
          bottom: "calc(66px + env(safe-area-inset-bottom, 0px))",
          backgroundColor: "var(--nav-bg)",
          borderColor: "var(--border-subtle)",
        }}
      >
        {interim && (
          <p className="mb-1.5 truncate rounded-lg bg-emerald-500/10 px-2.5 py-1 text-xs italic text-emerald-300">
            🎙️ Đang nghe ({micLang === "en-US" ? "EN" : "VI"}): &ldquo;{interim}&rdquo;
          </p>
        )}
        {micError && (
          <p className="mb-1.5 text-[11px] text-rose-400">{micError}</p>
        )}

        {/* Quick controls row: Switch Mic EN/VI + "Không hiểu, giải thích VI" button */}
        <div className="mb-2 flex items-center justify-between gap-2">
          <div
            className="inline-flex rounded-xl border p-0.5"
            style={{
              backgroundColor: "var(--bg-surface)",
              borderColor: "var(--border-subtle)",
            }}
          >
            <button
              type="button"
              onClick={() => {
                stopRecording();
                setMicLang("en-US");
              }}
              className="min-h-[32px] rounded-lg px-2.5 text-[11px] font-bold transition-all"
              style={{
                backgroundColor:
                  micLang === "en-US" ? "var(--accent-emerald)" : "transparent",
                color: micLang === "en-US" ? "#042f2e" : "var(--text-muted)",
              }}
            >
              🇺🇸 Mic EN
            </button>
            <button
              type="button"
              onClick={() => {
                stopRecording();
                setMicLang("vi-VN");
              }}
              className="min-h-[32px] rounded-lg px-2.5 text-[11px] font-bold transition-all"
              style={{
                backgroundColor:
                  micLang === "vi-VN" ? "var(--accent-cyan)" : "transparent",
                color: micLang === "vi-VN" ? "#042f2e" : "var(--text-muted)",
              }}
            >
              🇻🇳 Hỏi VI
            </button>
          </div>

          <button
            type="button"
            disabled={sending}
            onClick={() =>
              void sendMessage(
                "Tôi chưa hiểu rõ câu vừa rồi. Hãy giải thích chậm, dễ hiểu bằng tiếng Việt (từ vựng + ngữ pháp) và cho tôi 1 câu ngắn để nói lại nhé!"
              )
            }
            className="inline-flex min-h-[34px] items-center gap-1 rounded-xl border border-amber-500/35 bg-amber-500/10 px-2.5 text-[11px] font-bold text-amber-300 transition-all active:scale-95 disabled:opacity-45"
          >
            <HelpCircle className="h-3.5 w-3.5" />
            <span>Không hiểu · Giải thích VI</span>
          </button>
        </div>

        {/* Main Input + Mic + Send Bar */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void sendMessage();
          }}
          className="flex items-center gap-2"
        >
          <button
            type="button"
            onClick={toggleMic}
            aria-label={recording ? "Dừng nói" : "Bấm nói vào Mic"}
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl transition-all active:scale-95"
            style={{
              background: recording
                ? "linear-gradient(135deg, #f43f5e, #fb7185)"
                : micLang === "en-US"
                  ? "linear-gradient(135deg, #10b981, #06b6d4)"
                  : "linear-gradient(135deg, #06b6d4, #3b82f6)",
              color: "#042f2e",
            }}
          >
            {recording ? (
              <MicOff className="h-5 w-5 animate-pulse" />
            ) : (
              <Mic className="h-5 w-5" />
            )}
          </button>

          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder={
              micLang === "en-US"
                ? "Nói/gõ tiếng Anh hoặc hỏi tiếng Việt..."
                : "Nói/gõ câu hỏi tiếng Việt..."
            }
            className="min-h-[48px] flex-1 rounded-2xl border px-3.5 text-sm outline-none focus:border-emerald-500"
            style={{
              backgroundColor: "var(--bg-surface-2)",
              borderColor: recording
                ? "var(--accent-rose)"
                : "var(--border-subtle)",
              color: "var(--text-primary)",
            }}
          />

          <button
            type="submit"
            disabled={sending || !inputText.trim()}
            aria-label="Gửi tin nhắn"
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-500 text-slate-950 transition-all active:scale-95 disabled:opacity-40"
          >
            {sending ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : (
              <Send className="h-5 w-5" />
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
