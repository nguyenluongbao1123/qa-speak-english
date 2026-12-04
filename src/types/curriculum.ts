export type Priority = "High" | "Medium";
export type JiraStatus = "To Do" | "In Progress" | "Done";
export type PhaseId = "phase-1" | "phase-2" | "phase-3" | "phase-4";

export interface VocabItem {
  id: string;
  term: string;
  ipa?: string;
  viMeaning: string;
  example: string;
  category: string;
}

export interface TemplateItem {
  id: string;
  label: string;
  context: string;
  english: string;
  viNote: string;
}

export interface VinglishFix {
  id: string;
  vinglish: string;
  native: string;
  why: string;
}

export interface DailyBlock {
  id: string;
  title: string;
  minutes: number;
  activity: string;
  targetTab?: "study" | "test" | "drills";
}

export interface TranslationPrompt {
  id: string;
  vi: string;
  hint?: string;
  reference: string;
  keywords: string[];
  vinglishTraps?: string[];
}

export interface McqQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface RoleplayTurnPrompt {
  speaker: string;
  role: string;
  message: string;
  hint: string;
  expectedKeywords: string[];
  sampleReply: string;
}

export interface WritingSubPrompt {
  id: string;
  label: string;
  prompt: string;
  placeholder: string;
  minWords: number;
  maxWords?: number;
  timerSeconds?: number;
  requiredConcepts: string[];
  sampleAnswer: string;
}

export interface TestPart {
  id: string;
  title: string;
  maxScore: number;
  type:
    | "translation"
    | "writing"
    | "roleplay"
    | "mcq"
    | "pr_review"
    | "interview";
  instructions: string;
  codeSnippet?: string;
  codeLanguage?: string;
  scenarioContext?: string;
  translations?: TranslationPrompt[];
  writingPrompts?: WritingSubPrompt[];
  roleplayTurns?: RoleplayTurnPrompt[];
  roleplayPersona?: string;
  mcqQuestions?: McqQuestion[];
  rubricFocus: string[];
}

export interface LearningModule {
  id: string; // ENG-01 .. ENG-08
  jiraKey: string; // KAN-20 .. KAN-27
  jiraUrl: string;
  title: string;
  shortTitle: string;
  phaseId: PhaseId;
  phaseLabel: string;
  priority: Priority;
  defaultJiraStatus: JiraStatus;
  labels: string[];
  recommendedDays: string; // e.g. "Ngày 1–2"
  goal: string;
  passCondition: string;
  vocab: VocabItem[];
  templates: TemplateItem[];
  vinglishFixes: VinglishFix[];
  dailyPlan60m: DailyBlock[];
  testParts: TestPart[];
  capstoneCriteria?: {
    id: string;
    label: string;
    maxScore: number;
    description: string;
  }[];
}

export interface PartGrade {
  partId: string;
  title: string;
  score: number;
  maxScore: number;
  feedback: string;
  strengths: string[];
  improvements: string[];
  nativeSuggestion?: string;
}

export interface TestAttemptResult {
  id: string;
  moduleId: string;
  jiraKey: string;
  timestamp: string;
  totalScore: number;
  passed: boolean;
  graderMode: "ai-gemini" | "offline-rubric";
  summaryFeedback: string;
  vinglishCaught: { original: string; better: string; reason: string }[];
  parts: PartGrade[];
  jiraSynced?: boolean;
}

export interface UserSettings {
  geminiApiKey: string;
  geminiModel: string;
  jiraBaseUrl: string;
  jiraBoardUrl: string;
  jiraEmail: string;
  jiraApiToken: string;
  speechRate: number;
  theme: "dark" | "light";
  dailyGoalMinutes: number;
}

export interface DailyStudyLog {
  date: string; // YYYY-MM-DD
  minutesStudied: number;
  completedBlockIds: string[];
}

export interface AppProgressState {
  jiraStatusOverrides: Record<string, JiraStatus>;
  attempts: Record<string, TestAttemptResult[]>; // keyed by moduleId
  masteredVocabIds: string[];
  dailyLogs: Record<string, DailyStudyLog>; // keyed by YYYY-MM-DD
  activeModuleId: string;
}
