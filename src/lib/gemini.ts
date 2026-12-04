export const DEFAULT_GEMINI_MODEL = "gemini-3.5-flash-lite";

export const FALLBACK_GEMINI_MODELS = [
  "gemini-3.5-flash-lite",
  "gemini-3.5-flash",
  "gemini-3-flash-preview",
  "gemini-2.5-flash-lite",
  "gemini-2.5-flash",
];

interface GeminiModelEntry {
  name?: string;
  supportedGenerationMethods?: string[];
}

export async function listAvailableGeminiModels(apiKey: string): Promise<string[]> {
  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(
        apiKey
      )}`,
      { method: "GET" }
    );
    if (!res.ok) return [];
    const json = (await res.json()) as { models?: GeminiModelEntry[] };
    const names = (json.models || [])
      .filter(
        (m) =>
          m.name &&
          m.name.includes("gemini") &&
          !m.name.includes("embedding") &&
          !m.name.includes("tts") &&
          !m.name.includes("image") &&
          Array.isArray(m.supportedGenerationMethods) &&
          m.supportedGenerationMethods.includes("generateContent")
      )
      .map((m) => (m.name || "").replace(/^models\//, ""));

    // Prioritize flash-lite / flash newest versions first
    return names.sort((a, b) => {
      const score = (id: string) => {
        let s = 0;
        if (id.includes("3.5-flash-lite")) s += 100;
        else if (id.includes("3.5-flash")) s += 95;
        else if (id.includes("3-flash")) s += 85;
        else if (id.includes("2.5-flash-lite")) s += 75;
        else if (id.includes("flash")) s += 60;
        else if (id.includes("pro")) s += 40;
        if (id.includes("latest")) s += 5;
        if (id.includes("exp") || id.includes("preview")) s -= 5;
        return s;
      };
      return score(b) - score(a);
    });
  } catch {
    return [];
  }
}

export async function callGeminiGenerate(params: {
  apiKey: string;
  model?: string;
  body: Record<string, unknown>;
}): Promise<{
  ok: boolean;
  status: number;
  data?: unknown;
  errorText?: string;
  usedModel: string;
  availableModels?: string[];
}> {
  const initialModel = (params.model || DEFAULT_GEMINI_MODEL).trim();

  const invoke = async (modelId: string) => {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      modelId
    )}:generateContent?key=${encodeURIComponent(params.apiKey)}`;
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(params.body),
    });
    if (res.ok) {
      return { ok: true as const, status: res.status, data: await res.json() };
    }
    return { ok: false as const, status: res.status, errorText: await res.text() };
  };

  // 1. Try requested model first
  const first = await invoke(initialModel);
  if (first.ok) {
    return { ok: true, status: first.status, data: first.data, usedModel: initialModel };
  }

  // 2. If 404 (deprecated/unavailable model), discover live available models & retry!
  if (first.status === 404) {
    const discovered = await listAvailableGeminiModels(params.apiKey);
    const candidates = Array.from(
      new Set([...discovered, ...FALLBACK_GEMINI_MODELS])
    ).filter((m) => m !== initialModel);

    for (const candidate of candidates.slice(0, 5)) {
      const attempt = await invoke(candidate);
      if (attempt.ok) {
        return {
          ok: true,
          status: attempt.status,
          data: attempt.data,
          usedModel: candidate,
          availableModels: discovered.length > 0 ? discovered : undefined,
        };
      }
    }

    return {
      ok: false,
      status: first.status,
      errorText: first.errorText,
      usedModel: initialModel,
      availableModels: discovered.length > 0 ? discovered : undefined,
    };
  }

  return {
    ok: false,
    status: first.status,
    errorText: first.errorText,
    usedModel: initialModel,
  };
}
