"use client";

import { useState } from "react";
import {
  CheckCircle2,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  KeyRound,
  Link2,
  Loader2,
  Lock,
  Moon,
  RefreshCw,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Sun,
  Trash2,
  Upload,
  Volume2,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { speakEnglish } from "@/lib/speech";

export default function SettingsPage() {
  const {
    settings,
    serverConfig,
    effectiveHasAi,
    effectiveHasJira,
    updateSettings,
    canInstallPwa,
    triggerInstallPwa,
    syncAllJiraStatuses,
    lockApp,
    exportBackupJson,
    importBackupJson,
    resetProgress,
  } = useApp();

  const [aiTesting, setAiTesting] = useState(false);
  const [aiStatus, setAiStatus] = useState<{ ok: boolean; text: string } | null>(null);
  const [discoveredModels, setDiscoveredModels] = useState<string[]>([]);
  const [showGeminiKey, setShowGeminiKey] = useState(false);
  const [showJiraToken, setShowJiraToken] = useState(false);

  const [jiraSyncing, setJiraSyncing] = useState(false);
  const [jiraStatus, setJiraStatus] = useState<{ ok: boolean; text: string } | null>(null);

  const [backupText, setBackupText] = useState("");
  const [backupNotice, setBackupNotice] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const handleTestGemini = async () => {
    setAiTesting(true);
    setAiStatus(null);
    try {
      const res = await fetch("/api/ai/evaluate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          testConnection: true,
          apiKey: settings.geminiApiKey,
          model: settings.geminiModel,
        }),
      });
      const data = await res.json();
      if (Array.isArray(data.availableModels) && data.availableModels.length > 0) {
        setDiscoveredModels(data.availableModels);
      }
      if (data.ok) {
        if (data.model && data.model !== settings.geminiModel) {
          updateSettings({ geminiModel: data.model });
        }
        setAiStatus({
          ok: true,
          text: `Kết nối thành công tới ${data.model}! AI Examiner đã sẵn sàng chấm điểm & đóng vai.`,
        });
      } else {
        setAiStatus({
          ok: false,
          text: data.error || "Không kết nối được Gemini API.",
        });
      }
    } catch {
      setAiStatus({ ok: false, text: "Lỗi mạng khi kiểm tra Gemini API." });
    } finally {
      setAiTesting(false);
    }
  };

  const handleSyncJira = async () => {
    setJiraSyncing(true);
    setJiraStatus(null);
    const res = await syncAllJiraStatuses();
    setJiraStatus({ ok: res.ok, text: res.message });
    setJiraSyncing(false);
  };

  const handleDownloadBackup = () => {
    const json = exportBackupJson();
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `qa-speak-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setBackupNotice("Đã tải file JSON sao lưu tiến độ!");
  };

  const handleImportBackup = () => {
    if (!backupText.trim()) return;
    const res = importBackupJson(backupText);
    setBackupNotice(res.message);
    if (res.ok) setBackupText("");
  };

  return (
    <div className="space-y-4 px-4 pt-4">
      <header>
        <h1 className="text-lg font-extrabold tracking-tight">
          Jira Sync, AI Examiner & Cài đặt
        </h1>
        <p className="mt-0.5 text-xs" style={{ color: "var(--text-muted)" }}>
          API Key chỉ lưu trên chính điện thoại của bạn (localStorage)
        </p>
      </header>

      {/* 1. PWA INSTALL TO PHONE CARD */}
      <section
        className="surface-card space-y-3 p-4"
        style={{
          background:
            "linear-gradient(155deg, rgba(6,182,212,0.12), rgba(16,185,129,0.06))",
          borderColor: "rgba(6, 182, 212, 0.32)",
        }}
      >
        <div className="flex items-center gap-2">
          <Smartphone className="h-5 w-5 text-cyan-400" />
          <h2 className="text-sm font-bold">Cài app lên màn hình chính điện thoại</h2>
        </div>

        {canInstallPwa && (
          <button
            type="button"
            onClick={triggerInstallPwa}
            className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-cyan-400 text-xs font-extrabold text-slate-950 transition-all active:scale-[0.98]"
          >
            <Download className="h-4 w-4" />
            <span>Cài đặt QA Speak ngay (PWA)</span>
          </button>
        )}

        <div className="grid grid-cols-1 gap-2 text-xs">
          <div className="surface-soft space-y-1 p-3">
            <p className="font-bold text-cyan-300">📱 iPhone — Safari (hoặc Chrome iOS)</p>
            <p className="leading-relaxed" style={{ color: "var(--text-secondary)" }}>
              1. Thoát chế độ <strong>Ẩn danh (Private)</strong> & mở trực tiếp trong <strong>Safari</strong> (không mở trong Zalo/Messenger).
            </p>
            <p className="leading-relaxed" style={{ color: "var(--text-secondary)" }}>
              2. Bấm nút <strong>Chia sẻ (⬆️)</strong> ở cạnh dưới Safari (hoặc góc phải thanh URL trên Chrome iOS) → <strong>vuốt lên / bấm Xem thêm (⋯)</strong> → chọn <strong>Thêm vào MH chính (Add to Home Screen)</strong> → <strong>Thêm</strong>.
            </p>
          </div>
          <div className="surface-soft p-3">
            <p className="font-bold text-emerald-300">🤖 Android (Google Chrome)</p>
            <p className="mt-1 leading-relaxed" style={{ color: "var(--text-secondary)" }}>
              Mở bằng Chrome (không ẩn danh) → bấm nút xanh ở trên hoặc menu <strong>⋮</strong> góc phải → chọn{" "}
              <strong>Cài đặt ứng dụng (Install app)</strong>.
            </p>
          </div>
        </div>
      </section>

      {/* 2. GEMINI AI EXAMINER */}
      <section className="surface-card space-y-3 p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-emerald-400" />
            <h2 className="text-sm font-bold">AI Gemini Examiner (Chấm bài & Đóng vai)</h2>
          </div>
          <a
            href="https://aistudio.google.com/apikey"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-[11px] font-semibold text-cyan-400 underline"
          >
            <span>Lấy key free</span>
            <ExternalLink className="h-3 w-3" />
          </a>
        </div>

        <p className="text-xs leading-relaxed" style={{ color: "var(--text-muted)" }}>
          Nhập Gemini API Key miễn phí để AI chấm sâu từng câu theo rubric Jira và đóng vai Dev/PM phản biện trực tiếp. Để trống vẫn chấm được bằng Offline Rubric Engine!
        </p>

        {serverConfig.hasServerGemini && (
          <div className="flex items-center gap-2 rounded-xl border border-emerald-500/35 bg-emerald-500/10 px-3 py-2 text-xs font-semibold text-emerald-300">
            <ShieldCheck className="h-4 w-4 shrink-0" />
            <span>Đã cấu hình sẵn GEMINI_API_KEY trên Server — không cần nhập lại trên điện thoại!</span>
          </div>
        )}

        <div className="space-y-2">
          <label className="block text-xs font-semibold">
            Gemini API Key {serverConfig.hasServerGemini ? "(tùy chọn ghi đè)" : ""}
          </label>
          <div className="relative flex items-center">
            <input
              type={showGeminiKey ? "text" : "password"}
              autoComplete="new-password"
              spellCheck={false}
              value={settings.geminiApiKey}
              onChange={(e) =>
                updateSettings({ geminiApiKey: e.target.value.trim() })
              }
              placeholder="AIzaSy..."
              className="min-h-[46px] w-full rounded-xl border pl-3.5 pr-12 font-mono text-xs outline-none focus:border-emerald-500"
              style={{
                backgroundColor: "var(--bg-surface-2)",
                borderColor: "var(--border-subtle)",
                color: "var(--text-primary)",
              }}
            />
            <button
              type="button"
              onClick={() => setShowGeminiKey((v) => !v)}
              aria-label={showGeminiKey ? "Ẩn API Key" : "Hiện API Key"}
              className="absolute right-1.5 flex h-9 w-9 items-center justify-center rounded-lg"
              style={{ color: "var(--text-muted)" }}
            >
              {showGeminiKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          {settings.geminiApiKey.trim().length > 0 &&
            !settings.geminiApiKey.trim().startsWith("AIza") && (
              <p className="text-[11px] font-medium text-amber-400">
                ⚠️ Gemini API Key chuẩn luôn bắt đầu bằng <code>AIza...</code> (hãy bấm biểu tượng mắt để kiểm tra xem trình duyệt có tự điền nhầm mật khẩu hoặc bạn dán nhầm tên project không).
              </p>
            )}
        </div>

        <div className="space-y-2">
          <label className="block text-xs font-semibold">Model</label>
          <select
            value={settings.geminiModel}
            onChange={(e) => updateSettings({ geminiModel: e.target.value })}
            className="min-h-[46px] w-full rounded-xl border px-3 font-mono text-xs outline-none"
            style={{
              backgroundColor: "var(--bg-surface-2)",
              borderColor: "var(--border-subtle)",
              color: "var(--text-primary)",
            }}
          >
            {Array.from(
              new Set([
                settings.geminiModel,
                "gemini-3.5-flash-lite",
                "gemini-3.5-flash",
                "gemini-2.5-flash-lite",
                ...discoveredModels,
              ])
            )
              .filter(Boolean)
              .map((m) => (
                <option key={m} value={m}>
                  {m === "gemini-3.5-flash-lite"
                    ? `${m} (Khuyên dùng)`
                    : m}
                </option>
              ))}
          </select>
        </div>

        <button
          type="button"
          disabled={aiTesting || !effectiveHasAi}
          onClick={handleTestGemini}
          className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 text-xs font-extrabold text-slate-950 transition-all active:scale-[0.98] disabled:opacity-45"
        >
          {aiTesting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Đang kiểm tra kết nối...</span>
            </>
          ) : (
            <>
              <CheckCircle2 className="h-4 w-4" />
              <span>Kiểm tra kết nối Gemini AI</span>
            </>
          )}
        </button>

        {aiStatus && (
          <p
            className={`text-xs font-semibold ${
              aiStatus.ok ? "text-emerald-400" : "text-rose-400"
            }`}
          >
            {aiStatus.text}
          </p>
        )}
      </section>

      {/* 3. JIRA CLOUD SYNC */}
      <section className="surface-card space-y-3 p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Link2 className="h-4 w-4 text-cyan-400" />
            <h2 className="text-sm font-bold">Đồng bộ Jira Cloud (Tùy chọn 1 chạm)</h2>
          </div>
          <a
            href="https://id.atlassian.com/manage-profile/security/api-tokens"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-[11px] font-semibold text-cyan-400 underline"
          >
            <span>Tạo API Token</span>
            <ExternalLink className="h-3 w-3" />
          </a>
        </div>

        <p className="text-xs leading-relaxed" style={{ color: "var(--text-muted)" }}>
          Không cần nhập cũng có thể bấm mở link ticket để tự kéo Done trên Jira. Nếu nhập Email + Atlassian API Token, app có thể đồng bộ trạng thái & bấm 1 chạm chuyển ticket sang Done + comment điểm!
        </p>

        {serverConfig.hasServerJira && (
          <div className="flex items-center gap-2 rounded-xl border border-cyan-500/35 bg-cyan-500/10 px-3 py-2 text-xs font-semibold text-cyan-300">
            <ShieldCheck className="h-4 w-4 shrink-0" />
            <span>Đã cấu hình sẵn Jira Email & Token trên Server — dùng được 1-chạm ngay!</span>
          </div>
        )}

        <div className="space-y-2">
          <label className="block text-xs font-semibold">Jira Site URL</label>
          <input
            type="url"
            value={settings.jiraBaseUrl}
            onChange={(e) => updateSettings({ jiraBaseUrl: e.target.value })}
            className="min-h-[44px] w-full rounded-xl border px-3 font-mono text-xs outline-none"
            style={{
              backgroundColor: "var(--bg-surface-2)",
              borderColor: "var(--border-subtle)",
              color: "var(--text-primary)",
            }}
          />
        </div>

        <div className="space-y-2">
          <label className="block text-xs font-semibold">Atlassian Email</label>
          <input
            type="email"
            value={settings.jiraEmail}
            onChange={(e) => updateSettings({ jiraEmail: e.target.value })}
            placeholder="luongbaonguyen12@gmail.com"
            className="min-h-[44px] w-full rounded-xl border px-3 text-xs outline-none"
            style={{
              backgroundColor: "var(--bg-surface-2)",
              borderColor: "var(--border-subtle)",
              color: "var(--text-primary)",
            }}
          />
        </div>

        <div className="space-y-2">
          <label className="block text-xs font-semibold">Jira API Token</label>
          <div className="relative flex items-center">
            <input
              type={showJiraToken ? "text" : "password"}
              autoComplete="new-password"
              spellCheck={false}
              value={settings.jiraApiToken}
              onChange={(e) =>
                updateSettings({ jiraApiToken: e.target.value.trim() })
              }
              placeholder="ATATT3x..."
              className="min-h-[44px] w-full rounded-xl border pl-3 pr-12 font-mono text-xs outline-none"
              style={{
                backgroundColor: "var(--bg-surface-2)",
                borderColor: "var(--border-subtle)",
                color: "var(--text-primary)",
              }}
            />
            <button
              type="button"
              onClick={() => setShowJiraToken((v) => !v)}
              aria-label={showJiraToken ? "Ẩn Jira Token" : "Hiện Jira Token"}
              className="absolute right-1.5 flex h-9 w-9 items-center justify-center rounded-lg"
              style={{ color: "var(--text-muted)" }}
            >
              {showJiraToken ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <button
          type="button"
          disabled={jiraSyncing || !effectiveHasJira}
          onClick={handleSyncJira}
          className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl border border-cyan-500/40 bg-cyan-500/15 text-xs font-bold text-cyan-300 transition-all active:scale-[0.98] disabled:opacity-45"
        >
          {jiraSyncing ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Đang đồng bộ KAN-20..KAN-27...</span>
            </>
          ) : (
            <>
              <RefreshCw className="h-4 w-4" />
              <span>Đồng bộ trạng thái từ Jira Board KAN ngay</span>
            </>
          )}
        </button>

        {jiraStatus && (
          <p
            className={`text-xs font-semibold ${
              jiraStatus.ok ? "text-emerald-400" : "text-rose-400"
            }`}
          >
            {jiraStatus.text}
          </p>
        )}
      </section>

      {/* 3.5 PIN SECURITY LOCK STATUS */}
      {serverConfig.pinRequired && (
        <section className="surface-card space-y-2.5 border-emerald-500/30 p-4">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-emerald-400" />
            <h2 className="text-sm font-bold">Bảo mật mã PIN (HttpOnly Cookie)</h2>
          </div>
          <p className="text-xs leading-relaxed" style={{ color: "var(--text-muted)" }}>
            Ứng dụng đang được khóa bảo vệ bằng <code>APP_ACCESS_PIN</code> trên server. Phiên hiện tại đã mở khóa (hiệu lực 30 ngày).
          </p>
          <button
            type="button"
            onClick={() => void lockApp()}
            className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-amber-500/35 bg-amber-500/10 text-xs font-bold text-amber-300 transition-all active:scale-95"
          >
            <Lock className="h-4 w-4" />
            <span>Khóa app ngay (Đăng xuất phiên PIN)</span>
          </button>
        </section>
      )}

      {/* 4. APPEARANCE & VOICE */}
      <section className="surface-card space-y-4 p-4">
        <h2 className="flex items-center gap-2 text-sm font-bold">
          <KeyRound className="h-4 w-4 text-amber-400" />
          <span>Giao diện, Giọng đọc & Mục tiêu ngày</span>
        </h2>

        {/* Theme */}
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold">Chế độ hiển thị</span>
          <div className="flex gap-1.5">
            <button
              type="button"
              onClick={() => updateSettings({ theme: "dark" })}
              className="flex min-h-[40px] items-center gap-1.5 rounded-xl border px-3 text-xs font-bold"
              style={{
                backgroundColor:
                  settings.theme === "dark"
                    ? "rgba(16, 185, 129, 0.16)"
                    : "var(--bg-surface-2)",
                borderColor:
                  settings.theme === "dark"
                    ? "var(--accent-emerald)"
                    : "var(--border-subtle)",
              }}
            >
              <Moon className="h-3.5 w-3.5" />
              <span>Tối</span>
            </button>
            <button
              type="button"
              onClick={() => updateSettings({ theme: "light" })}
              className="flex min-h-[40px] items-center gap-1.5 rounded-xl border px-3 text-xs font-bold"
              style={{
                backgroundColor:
                  settings.theme === "light"
                    ? "rgba(16, 185, 129, 0.16)"
                    : "var(--bg-surface-2)",
                borderColor:
                  settings.theme === "light"
                    ? "var(--accent-emerald)"
                    : "var(--border-subtle)",
              }}
            >
              <Sun className="h-3.5 w-3.5" />
              <span>Sáng</span>
            </button>
          </div>
        </div>

        {/* Speech speed */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold">Tốc độ giọng đọc mẫu (EN-US)</span>
            <span className="font-mono font-bold text-cyan-400">
              {settings.speechRate.toFixed(2)}x
            </span>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="range"
              min="0.75"
              max="1.15"
              step="0.05"
              value={settings.speechRate}
              onChange={(e) =>
                updateSettings({ speechRate: parseFloat(e.target.value) })
              }
              className="flex-1 accent-emerald-500"
            />
            <button
              type="button"
              onClick={() =>
                speakEnglish(
                  "Yesterday, I completed API regression with a 100 percent pass rate.",
                  settings.speechRate
                )
              }
              className="inline-flex min-h-[40px] items-center gap-1 rounded-xl border px-3 text-xs font-semibold"
              style={{
                backgroundColor: "var(--bg-surface-2)",
                borderColor: "var(--border-subtle)",
              }}
            >
              <Volume2 className="h-3.5 w-3.5" />
              <span>Thử</span>
            </button>
          </div>
        </div>

        {/* Daily Goal */}
        <div className="space-y-1.5">
          <span className="block text-xs font-semibold">Mục tiêu học mỗi ngày</span>
          <div className="grid grid-cols-4 gap-1.5">
            {[30, 45, 60, 90].map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => updateSettings({ dailyGoalMinutes: m })}
                className="min-h-[40px] rounded-xl border font-mono text-xs font-bold"
                style={{
                  backgroundColor:
                    settings.dailyGoalMinutes === m
                      ? "rgba(16, 185, 129, 0.16)"
                      : "var(--bg-surface-2)",
                  borderColor:
                    settings.dailyGoalMinutes === m
                      ? "var(--accent-emerald)"
                      : "var(--border-subtle)",
                  color:
                    settings.dailyGoalMinutes === m
                      ? "var(--accent-emerald)"
                      : "var(--text-secondary)",
                }}
              >
                {m}p
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 5. BACKUP & RESET */}
      <section className="surface-card space-y-3 p-4">
        <h2 className="text-sm font-bold">Sao lưu & Khôi phục tiến độ</h2>
        <button
          type="button"
          onClick={handleDownloadBackup}
          className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border text-xs font-bold"
          style={{
            backgroundColor: "var(--bg-surface-2)",
            borderColor: "var(--border-subtle)",
          }}
        >
          <Download className="h-4 w-4 text-cyan-400" />
          <span>Xuất file Backup tiến độ (.json)</span>
        </button>

        <div className="space-y-2">
          <textarea
            value={backupText}
            onChange={(e) => setBackupText(e.target.value)}
            rows={2}
            placeholder="Dán nội dung file backup JSON vào đây để khôi phục..."
            className="w-full rounded-xl border p-2.5 font-mono text-[11px] outline-none"
            style={{
              backgroundColor: "var(--bg-surface-2)",
              borderColor: "var(--border-subtle)",
              color: "var(--text-primary)",
            }}
          />
          {backupText.trim() && (
            <button
              type="button"
              onClick={handleImportBackup}
              className="flex min-h-[42px] w-full items-center justify-center gap-1.5 rounded-xl bg-cyan-500 text-xs font-bold text-slate-950"
            >
              <Upload className="h-4 w-4" />
              <span>Khôi phục từ JSON</span>
            </button>
          )}
        </div>

        {backupNotice && (
          <p className="text-xs font-semibold text-emerald-400">{backupNotice}</p>
        )}

        <div className="border-t pt-3" style={{ borderColor: "var(--border-subtle)" }}>
          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-xl border border-rose-500/30 bg-rose-500/10 text-xs font-bold text-rose-400"
            >
              <Trash2 className="h-4 w-4" />
              <span>Xóa toàn bộ tiến độ học tập</span>
            </button>
          ) : (
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="min-h-[44px] rounded-xl border text-xs font-bold"
                style={{ borderColor: "var(--border-subtle)" }}
              >
                Hủy
              </button>
              <button
                type="button"
                onClick={() => {
                  resetProgress();
                  setConfirmReset(false);
                  setBackupNotice("Đã đặt lại toàn bộ tiến độ học tập.");
                }}
                className="min-h-[44px] rounded-xl bg-rose-500 text-xs font-bold text-white"
              >
                Xác nhận xóa
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
