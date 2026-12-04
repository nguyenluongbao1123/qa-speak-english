import { MODULES_PART_1 } from "./modules-part1";
import { MODULES_PART_2 } from "./modules-part2";
import { LearningModule, VocabItem, VinglishFix } from "@/types/curriculum";

export const LEARNING_MODULES: LearningModule[] = [
  ...MODULES_PART_1,
  ...MODULES_PART_2,
];

export function getModuleById(id: string): LearningModule | undefined {
  return LEARNING_MODULES.find(
    (m) => m.id.toUpperCase() === id.toUpperCase() || m.jiraKey.toUpperCase() === id.toUpperCase()
  );
}

export const ALL_VOCAB: (VocabItem & { moduleId: string; jiraKey: string })[] =
  LEARNING_MODULES.flatMap((m) =>
    m.vocab.map((v) => ({ ...v, moduleId: m.id, jiraKey: m.jiraKey }))
  );

export const ALL_VINGLISH: (VinglishFix & { moduleId: string; jiraKey: string })[] =
  LEARNING_MODULES.flatMap((m) =>
    m.vinglishFixes.map((v) => ({ ...v, moduleId: m.id, jiraKey: m.jiraKey }))
  );

export const DEFAULT_JIRA_BASE_URL = "https://luongbaonguyen12.atlassian.net";
export const DEFAULT_JIRA_BOARD_URL =
  "https://luongbaonguyen12.atlassian.net/jira/software/projects/KAN/boards/2";

export { TECH_SYMBOLS, SIXTEEN_DAY_ROADMAP } from "./symbols";
