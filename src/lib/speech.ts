"use client";

export type SpeechLang = "en-US" | "vi-VN";

export function isTtsSupported(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}

export function stopSpeaking(): void {
  if (!isTtsSupported()) return;
  window.speechSynthesis.cancel();
}

export function speakText(
  text: string,
  options?: { lang?: SpeechLang; rate?: number; onEnd?: () => void }
): void {
  const lang = options?.lang ?? "en-US";
  const rate = options?.rate ?? 0.95;
  const onEnd = options?.onEnd;

  if (!isTtsSupported() || !text.trim()) {
    onEnd?.();
    return;
  }
  window.speechSynthesis.cancel();
  const cleanText = text.replace(/[`*_#]/g, "").trim();
  const utterance = new SpeechSynthesisUtterance(cleanText);
  utterance.lang = lang;
  utterance.rate = Math.min(1.25, Math.max(0.65, rate));
  utterance.pitch = 1.0;

  const voices = window.speechSynthesis.getVoices();
  const langPrefix = lang.slice(0, 2).toLowerCase();
  const preferred =
    voices.find(
      (v) =>
        v.lang.toLowerCase().replace("_", "-") === lang.toLowerCase() &&
        /google|samantha|aria|jenny|hoaimy|namminh|linh|natural|neural/i.test(v.name)
    ) ||
    voices.find((v) => v.lang.toLowerCase().replace("_", "-") === lang.toLowerCase()) ||
    voices.find((v) => v.lang.toLowerCase().startsWith(langPrefix));

  if (preferred) {
    utterance.voice = preferred;
  }
  utterance.onend = () => onEnd?.();
  utterance.onerror = () => onEnd?.();
  window.speechSynthesis.speak(utterance);
}

export function speakEnglish(
  text: string,
  rate = 0.95,
  onEnd?: () => void
): void {
  speakText(text, { lang: "en-US", rate, onEnd });
}

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  0: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((ev: SpeechRecognitionEventLike) => void) | null;
  onerror: ((ev: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

function getRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return w.SpeechRecognition || w.webkitSpeechRecognition || null;
}

export function isSttSupported(): boolean {
  return getRecognitionCtor() !== null;
}

export interface VoiceSession {
  stop: () => void;
}

export function startVoiceCapture(callbacks: {
  lang?: SpeechLang;
  continuous?: boolean;
  onTranscript: (finalChunk: string, interim: string) => void;
  onError: (msg: string) => void;
  onEnd: () => void;
}): VoiceSession | null {
  const Ctor = getRecognitionCtor();
  if (!Ctor) {
    callbacks.onError(
      "Trình duyệt chưa hỗ trợ nhận diện giọng nói (hãy dùng Chrome Android hoặc Safari iOS qua HTTPS)."
    );
    return null;
  }

  const rec = new Ctor();
  rec.lang = callbacks.lang ?? "en-US";
  rec.continuous = callbacks.continuous ?? true;
  rec.interimResults = true;

  rec.onresult = (event) => {
    let finalChunk = "";
    let interim = "";
    for (let i = event.resultIndex; i < event.results.length; i++) {
      const res = event.results[i];
      if (res.isFinal) {
        finalChunk += res[0].transcript + " ";
      } else {
        interim += res[0].transcript;
      }
    }
    callbacks.onTranscript(finalChunk.trim(), interim.trim());
  };

  rec.onerror = (ev) => {
    if (ev.error === "not-allowed") {
      callbacks.onError("Vui lòng cấp quyền Microphone cho trình duyệt để nói chuyện.");
    } else if (ev.error !== "no-speech" && ev.error !== "aborted") {
      callbacks.onError(`Lỗi Mic (${ev.error}). Bạn vẫn có thể gõ tin nhắn trực tiếp.`);
    }
  };

  rec.onend = () => callbacks.onEnd();

  try {
    rec.start();
  } catch {
    callbacks.onError("Không thể bật Microphone lúc này.");
    return null;
  }

  return {
    stop: () => {
      try {
        rec.stop();
      } catch {
        // ignore
      }
    },
  };
}
