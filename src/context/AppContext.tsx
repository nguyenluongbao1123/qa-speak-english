"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import {
  AppProgressState,
  JiraStatus,
  LearningModule,
  TestAttemptResult,
  UserSettings,
} from "@/types/curriculum";
import {
  computeStreak,
  DEFAULT_PROGRESS,
  DEFAULT_SETTINGS,
  getTodayKey,
  loadProgress,
  loadSettings,
  saveProgress,
  saveSettings,
} from "@/lib/storage";
import { LEARNING_MODULES } from "@/data";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export interface ServerConfigStatus {
  loaded: boolean;
  pinRequired: boolean;
  unlocked: boolean;
  hasServerGemini: boolean;
  hasServerJira: boolean;
}

interface AppContextValue {
  hydrated: boolean;
  progress: AppProgressState;
  settings: UserSettings;
  serverConfig: ServerConfigStatus;
  effectiveHasAi: boolean;
  effectiveHasJira: boolean;
  todayMinutes: number;
  todayCompletedBlocks: string[];
  streak: number;
  canInstallPwa: boolean;
  triggerInstallPwa: () => Promise<void>;
  refreshServerConfig: () => Promise<void>;
  unlockWithPin: (pin: string) => Promise<{ ok: boolean; message: string }>;
  lockApp: () => Promise<void>;
  updateSettings: (patch: Partial<UserSettings>) => void;
  setActiveModuleId: (moduleId: string) => void;
  toggleVocabMastered: (vocabId: string) => void;
  toggleDailyBlock: (blockId: string, minutes: number) => void;
  addStudyMinutes: (minutes: number) => void;
  recordAttempt: (attempt: TestAttemptResult) => void;
  markAttemptJiraSynced: (moduleId: string, attemptId: string) => void;
  updateJiraStatusLocal: (jiraKey: string, status: JiraStatus) => void;
  syncAllJiraStatuses: () => Promise<{ ok: boolean; message: string }>;
  transitionJiraIssue: (
    mod: LearningModule,
    targetStatus: JiraStatus,
    attempt?: TestAttemptResult
  ) => Promise<{ ok: boolean; message: string }>;
  exportBackupJson: () => string;
  importBackupJson: (jsonText: string) => { ok: boolean; message: string };
  resetProgress: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const [progress, setProgress] = useState<AppProgressState>(DEFAULT_PROGRESS);
  const [settings, setSettings] = useState<UserSettings>(DEFAULT_SETTINGS);
  const [serverConfig, setServerConfig] = useState<ServerConfigStatus>({
    loaded: false,
    pinRequired: false,
    unlocked: true,
    hasServerGemini: false,
    hasServerJira: false,
  });
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);

  const refreshServerConfig = useCallback(async () => {
    try {
      const res = await fetch("/api/config/status", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setServerConfig({
          loaded: true,
          pinRequired: Boolean(data.pinRequired),
          unlocked: Boolean(data.unlocked),
          hasServerGemini: Boolean(data.hasServerGemini),
          hasServerJira: Boolean(data.hasServerJira),
        });
        return;
      }
    } catch {
      // Offline fallback: allow offline study mode without blocking
    }
    setServerConfig((prev) => ({ ...prev, loaded: true }));
  }, []);

  const unlockWithPin = useCallback(
    async (pin: string) => {
      try {
        const res = await fetch("/api/auth/pin", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ pin }),
        });
        const data = await res.json();
        if (!res.ok || !data.ok) {
          return { ok: false, message: data.error || "Mã PIN không đúng." };
        }
        await refreshServerConfig();
        return { ok: true, message: "Đã mở khóa!" };
      } catch {
        return { ok: false, message: "Không thể kết nối server để kiểm tra PIN." };
      }
    },
    [refreshServerConfig]
  );

  const lockApp = useCallback(async () => {
    try {
      await fetch("/api/auth/pin", { method: "DELETE" });
    } catch {
      // ignore
    }
    await refreshServerConfig();
  }, [refreshServerConfig]);

  useEffect(() => {
    const p = loadProgress();
    const s = loadSettings();
    setProgress(p);
    setSettings(s);
    setHydrated(true);
    void refreshServerConfig();

    // Register Service Worker for PWA install & offline shell
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }

    const onInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener("beforeinstallprompt", onInstallPrompt);
    return () => window.removeEventListener("beforeinstallprompt", onInstallPrompt);
  }, [refreshServerConfig]);

  useEffect(() => {
    if (!hydrated) return;
    document.documentElement.setAttribute("data-theme", settings.theme);
  }, [hydrated, settings.theme]);

  const updateSettings = useCallback((patch: Partial<UserSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      saveSettings(next);
      return next;
    });
  }, []);

  const mutateProgress = useCallback(
    (updater: (prev: AppProgressState) => AppProgressState) => {
      setProgress((prev) => {
        const next = updater(prev);
        saveProgress(next);
        return next;
      });
    },
    []
  );

  const setActiveModuleId = useCallback(
    (moduleId: string) => {
      mutateProgress((prev) => ({ ...prev, activeModuleId: moduleId }));
    },
    [mutateProgress]
  );

  const toggleVocabMastered = useCallback(
    (vocabId: string) => {
      mutateProgress((prev) => {
        const exists = prev.masteredVocabIds.includes(vocabId);
        const masteredVocabIds = exists
          ? prev.masteredVocabIds.filter((id) => id !== vocabId)
          : [...prev.masteredVocabIds, vocabId];
        return { ...prev, masteredVocabIds };
      });
    },
    [mutateProgress]
  );

  const toggleDailyBlock = useCallback(
    (blockId: string, minutes: number) => {
      const today = getTodayKey();
      mutateProgress((prev) => {
        const cur = prev.dailyLogs[today] || {
          date: today,
          minutesStudied: 0,
          completedBlockIds: [],
        };
        const exists = cur.completedBlockIds.includes(blockId);
        const completedBlockIds = exists
          ? cur.completedBlockIds.filter((id) => id !== blockId)
          : [...cur.completedBlockIds, blockId];
        const minutesStudied = Math.max(
          0,
          cur.minutesStudied + (exists ? -minutes : minutes)
        );
        return {
          ...prev,
          dailyLogs: {
            ...prev.dailyLogs,
            [today]: { date: today, minutesStudied, completedBlockIds },
          },
        };
      });
    },
    [mutateProgress]
  );

  const addStudyMinutes = useCallback(
    (minutes: number) => {
      if (minutes <= 0) return;
      const today = getTodayKey();
      mutateProgress((prev) => {
        const cur = prev.dailyLogs[today] || {
          date: today,
          minutesStudied: 0,
          completedBlockIds: [],
        };
        return {
          ...prev,
          dailyLogs: {
            ...prev.dailyLogs,
            [today]: {
              ...cur,
              minutesStudied: cur.minutesStudied + minutes,
            },
          },
        };
      });
    },
    [mutateProgress]
  );

  const recordAttempt = useCallback(
    (attempt: TestAttemptResult) => {
      const today = getTodayKey();
      mutateProgress((prev) => {
        const existing = prev.attempts[attempt.moduleId] || [];
        const curLog = prev.dailyLogs[today] || {
          date: today,
          minutesStudied: 0,
          completedBlockIds: [],
        };
        return {
          ...prev,
          attempts: {
            ...prev.attempts,
            [attempt.moduleId]: [attempt, ...existing].slice(0, 15),
          },
          dailyLogs: {
            ...prev.dailyLogs,
            [today]: {
              ...curLog,
              minutesStudied: curLog.minutesStudied + 15,
            },
          },
        };
      });
    },
    [mutateProgress]
  );

  const markAttemptJiraSynced = useCallback(
    (moduleId: string, attemptId: string) => {
      mutateProgress((prev) => {
        const list = prev.attempts[moduleId] || [];
        return {
          ...prev,
          attempts: {
            ...prev.attempts,
            [moduleId]: list.map((a) =>
              a.id === attemptId ? { ...a, jiraSynced: true } : a
            ),
          },
        };
      });
    },
    [mutateProgress]
  );

  const updateJiraStatusLocal = useCallback(
    (jiraKey: string, status: JiraStatus) => {
      mutateProgress((prev) => ({
        ...prev,
        jiraStatusOverrides: {
          ...prev.jiraStatusOverrides,
          [jiraKey]: status,
        },
      }));
    },
    [mutateProgress]
  );

  const syncAllJiraStatuses = useCallback(async () => {
    try {
      const res = await fetch("/api/jira/status", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          baseUrl: settings.jiraBaseUrl,
          email: settings.jiraEmail,
          apiToken: settings.jiraApiToken,
          keys: LEARNING_MODULES.map((m) => m.jiraKey),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        return { ok: false, message: data.error || "Đồng bộ Jira thất bại." };
      }
      mutateProgress((prev) => ({
        ...prev,
        jiraStatusOverrides: {
          ...prev.jiraStatusOverrides,
          ...data.statuses,
        },
      }));
      return {
        ok: true,
        message: `Đã đồng bộ trạng thái ${Object.keys(data.statuses || {}).length} tickets từ Jira KAN!`,
      };
    } catch {
      return { ok: false, message: "Lỗi mạng khi kết nối Jira." };
    }
  }, [settings.jiraBaseUrl, settings.jiraEmail, settings.jiraApiToken, mutateProgress]);

  const transitionJiraIssue = useCallback(
    async (
      mod: LearningModule,
      targetStatus: JiraStatus,
      attempt?: TestAttemptResult
    ) => {
      try {
        const res = await fetch("/api/jira/transition", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            baseUrl: settings.jiraBaseUrl,
            email: settings.jiraEmail,
            apiToken: settings.jiraApiToken,
            issueKey: mod.jiraKey,
            targetStatus,
            score: attempt?.totalScore,
            moduleId: mod.id,
            graderMode: attempt?.graderMode,
            summaryFeedback: attempt?.summaryFeedback,
          }),
        });
        const data = await res.json();
        if (!res.ok || !data.ok) {
          return { ok: false, message: data.error || "Không thể chuyển trạng thái Jira." };
        }
        updateJiraStatusLocal(mod.jiraKey, targetStatus);
        if (attempt) {
          markAttemptJiraSynced(mod.id, attempt.id);
        }
        return {
          ok: true,
          message: `Đã chuyển ${mod.jiraKey} sang "${targetStatus}"${data.commented ? " và ghi comment điểm thi" : ""} trên Jira!`,
        };
      } catch {
        return { ok: false, message: "Lỗi mạng khi gửi yêu cầu cập nhật Jira." };
      }
    },
    [
      settings.jiraBaseUrl,
      settings.jiraEmail,
      settings.jiraApiToken,
      updateJiraStatusLocal,
      markAttemptJiraSynced,
    ]
  );

  const triggerInstallPwa = useCallback(async () => {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    await deferredPrompt.userChoice;
    setDeferredPrompt(null);
  }, [deferredPrompt]);

  const exportBackupJson = useCallback(() => {
    return JSON.stringify(
      {
        version: 1,
        exportedAt: new Date().toISOString(),
        progress,
      },
      null,
      2
    );
  }, [progress]);

  const importBackupJson = useCallback(
    (jsonText: string) => {
      try {
        const parsed = JSON.parse(jsonText) as { progress?: AppProgressState };
        if (!parsed.progress || typeof parsed.progress !== "object") {
          return { ok: false, message: "File backup không đúng định dạng." };
        }
        const merged: AppProgressState = {
          ...DEFAULT_PROGRESS,
          ...parsed.progress,
        };
        setProgress(merged);
        saveProgress(merged);
        return { ok: true, message: "Đã khôi phục tiến độ học tập thành công!" };
      } catch {
        return { ok: false, message: "JSON không hợp lệ." };
      }
    },
    []
  );

  const resetProgress = useCallback(() => {
    setProgress(DEFAULT_PROGRESS);
    saveProgress(DEFAULT_PROGRESS);
  }, []);

  const todayLog = progress.dailyLogs[getTodayKey()];
  const todayMinutes = todayLog?.minutesStudied || 0;
  const todayCompletedBlocks = todayLog?.completedBlockIds || [];
  const streak = useMemo(() => computeStreak(progress.dailyLogs), [progress.dailyLogs]);

  const effectiveHasAi = Boolean(settings.geminiApiKey.trim()) || serverConfig.hasServerGemini;
  const effectiveHasJira =
    Boolean(settings.jiraEmail.trim() && settings.jiraApiToken.trim()) ||
    serverConfig.hasServerJira;

  const value: AppContextValue = {
    hydrated,
    progress,
    settings,
    serverConfig,
    effectiveHasAi,
    effectiveHasJira,
    todayMinutes,
    todayCompletedBlocks,
    streak,
    canInstallPwa: deferredPrompt !== null,
    triggerInstallPwa,
    refreshServerConfig,
    unlockWithPin,
    lockApp,
    updateSettings,
    setActiveModuleId,
    toggleVocabMastered,
    toggleDailyBlock,
    addStudyMinutes,
    recordAttempt,
    markAttemptJiraSynced,
    updateJiraStatusLocal,
    syncAllJiraStatuses,
    transitionJiraIssue,
    exportBackupJson,
    importBackupJson,
    resetProgress,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
}
