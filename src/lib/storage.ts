import {
  AppProgressState,
  DailyStudyLog,
  JiraStatus,
  TestAttemptResult,
  UserSettings,
} from "@/types/curriculum";
import { DEFAULT_JIRA_BASE_URL, DEFAULT_JIRA_BOARD_URL } from "@/data";

const PROGRESS_KEY = "qa_speak_progress_v1";
const SETTINGS_KEY = "qa_speak_settings_v1";

export const DEFAULT_SETTINGS: UserSettings = {
  geminiApiKey: "",
  geminiModel: "gemini-3.5-flash-lite",
  jiraBaseUrl: DEFAULT_JIRA_BASE_URL,
  jiraBoardUrl: DEFAULT_JIRA_BOARD_URL,
  jiraEmail: "luongbaonguyen12@gmail.com",
  jiraApiToken: "",
  speechRate: 0.95,
  theme: "dark",
  dailyGoalMinutes: 60,
};

export const DEFAULT_PROGRESS: AppProgressState = {
  jiraStatusOverrides: {
    "KAN-20": "In Progress",
  },
  attempts: {},
  masteredVocabIds: [],
  dailyLogs: {},
  activeModuleId: "ENG-01",
};

export function getTodayKey(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function loadProgress(): AppProgressState {
  if (typeof window === "undefined") return DEFAULT_PROGRESS;
  try {
    const raw = window.localStorage.getItem(PROGRESS_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<AppProgressState>;
    return {
      ...DEFAULT_PROGRESS,
      ...parsed,
      jiraStatusOverrides: {
        ...DEFAULT_PROGRESS.jiraStatusOverrides,
        ...(parsed.jiraStatusOverrides || {}),
      },
      attempts: parsed.attempts || {},
      masteredVocabIds: parsed.masteredVocabIds || [],
      dailyLogs: parsed.dailyLogs || {},
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export function saveProgress(state: AppProgressState): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(PROGRESS_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function loadSettings(): UserSettings {
  if (typeof window === "undefined") return DEFAULT_SETTINGS;
  try {
    const raw = window.localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const merged = { ...DEFAULT_SETTINGS, ...(JSON.parse(raw) as Partial<UserSettings>) };
    // Auto-migrate deprecated Gemini 2.0/2.5 default models to 3.5-flash-lite
    if (merged.geminiModel === "gemini-2.5-flash" || merged.geminiModel === "gemini-2.0-flash") {
      merged.geminiModel = "gemini-3.5-flash-lite";
    }
    return merged;
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: UserSettings): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function getBestAttempt(
  attempts: Record<string, TestAttemptResult[]>,
  moduleId: string
): TestAttemptResult | undefined {
  const list = attempts[moduleId];
  if (!list || list.length === 0) return undefined;
  return list.reduce((best, cur) => (cur.totalScore > best.totalScore ? cur : best), list[0]);
}

export function getEffectiveJiraStatus(
  progress: AppProgressState,
  jiraKey: string,
  defaultStatus: JiraStatus
): JiraStatus {
  return progress.jiraStatusOverrides[jiraKey] || defaultStatus;
}

export function computeStreak(dailyLogs: Record<string, DailyStudyLog>): number {
  let streak = 0;
  const cursor = new Date();
  for (let i = 0; i < 365; i++) {
    const key = `${cursor.getFullYear()}-${String(cursor.getMonth() + 1).padStart(2, "0")}-${String(cursor.getDate()).padStart(2, "0")}`;
    const log = dailyLogs[key];
    if (log && (log.minutesStudied >= 5 || log.completedBlockIds.length > 0)) {
      streak++;
    } else if (i > 0) {
      break;
    }
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}
