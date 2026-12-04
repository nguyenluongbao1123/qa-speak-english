export interface TechSymbol {
  symbol: string;
  spoken: string;
  ipa: string;
  usage: string;
  exampleSpoken: string;
}

export const TECH_SYMBOLS: TechSymbol[] = [
  {
    symbol: "|",
    spoken: "pipe",
    ipa: "/paɪp/",
    usage: "HL7 v2 field delimiter (MSA|AE)",
    exampleSpoken: "M-S-A pipe A-E pipe message nine-zero-two-one",
  },
  {
    symbol: "~",
    spoken: "tilde",
    ipa: "/ˈtɪl.də/",
    usage: "X12 EDI segment terminator & HL7 repetition",
    exampleSpoken: "Every X12 segment ends with a tilde.",
  },
  {
    symbol: "*",
    spoken: "asterisk",
    ipa: "/ˈæs.tər.ɪsk/",
    usage: "X12 EDI element separator (NM1*IL*1)",
    exampleSpoken: "N-M-one asterisk I-L asterisk one",
  },
  {
    symbol: "^",
    spoken: "caret",
    ipa: "/ˈkær.ət/",
    usage: "HL7 component separator (ACK^A01)",
    exampleSpoken: "Ack caret A-zero-one",
  },
  {
    symbol: "/",
    spoken: "forward slash",
    ipa: "/ˈfɔːr.wərd slæʃ/",
    usage: "API paths & URLs (/api/v1/claims)",
    exampleSpoken: "forward slash api slash v1 slash claims",
  },
  {
    symbol: "\\",
    spoken: "backslash",
    ipa: "/ˈbæk.slæʃ/",
    usage: "HL7 escape char & Windows paths",
    exampleSpoken: "M-S-H pipe caret tilde backslash ampersand",
  },
  {
    symbol: "_",
    spoken: "underscore",
    ipa: "/ˈʌn.dər.skɔːr/",
    usage: "Error codes (HELD_PRICE_VARIANCE)",
    exampleSpoken: "HELD underscore PRICE underscore VARIANCE",
  },
  {
    symbol: "-",
    spoken: "hyphen / dash",
    ipa: "/ˈhaɪ.fən/",
    usage: "Jira keys & flags (KAN-20, sign-off)",
    exampleSpoken: "K-A-N dash twenty",
  },
  {
    symbol: "{ }",
    spoken: "curly braces",
    ipa: "/ˈkɜːr.li ˈbreɪ.sɪz/",
    usage: "JSON objects & Playwright destructuring ({ page })",
    exampleSpoken: "Destructure page inside curly braces",
  },
  {
    symbol: "[ ]",
    spoken: "square brackets",
    ipa: "/skwer ˈbræk.ɪts/",
    usage: "JSON arrays & XPath predicates",
    exampleSpoken: "Check index zero inside square brackets",
  },
];

export interface DayRoadmapItem {
  day: number;
  moduleId: string;
  jiraKey: string;
  focusTitle: string;
  sessionGoal: string;
  minutes: number;
}

export const SIXTEEN_DAY_ROADMAP: DayRoadmapItem[] = [
  { day: 1, moduleId: "ENG-01", jiraKey: "KAN-20", focusTitle: "Daily Stand-up: Vocab & 3 Templates", sessionGoal: "Thuộc 9 thuật ngữ + luyện nói Yesterday/Today/Blocker trong 60s", minutes: 60 },
  { day: 2, moduleId: "ENG-01", jiraKey: "KAN-20", focusTitle: "Daily Stand-up: Pass Gate ≥ 80 → Done", sessionGoal: "Thi 3 phần ENG-01 + trả lời Scrum Master -> kéo Done KAN-20", minutes: 60 },
  { day: 3, moduleId: "ENG-02", jiraKey: "KAN-21", focusTitle: "Bug Triage: Viết Bug & Phản biện lịch sự", sessionGoal: "Thuộc 9 từ vựng + cấu trúc Bug Report NM109 + mẫu câu với Dev/PM", minutes: 60 },
  { day: 4, moduleId: "ENG-02", jiraKey: "KAN-21", focusTitle: "Bug Triage: Roleplay & Pass Gate ≥ 80", sessionGoal: "Thi Bug Report NM109 + 3 lượt Roleplay -> kéo Done KAN-21", minutes: 60 },
  { day: 5, moduleId: "ENG-03", jiraKey: "KAN-22", focusTitle: "API/HL7/EDI: Ký tự, HTTP & Đọc Log", sessionGoal: "Phản xạ 10 ký tự + 401/403, 400/422, 500/503 + đọc log MSA|AE", minutes: 60 },
  { day: 6, moduleId: "ENG-03", jiraKey: "KAN-22", focusTitle: "API/HL7/EDI: Pass Gate ≥ 80 → Done", sessionGoal: "Thi phân biệt HTTP + giải thích HL7/810 + 6 MCQ -> kéo Done KAN-22", minutes: 60 },
  { day: 7, moduleId: "ENG-04", jiraKey: "KAN-23", focusTitle: "Playwright & PR Review: Labels & POM", sessionGoal: "Thuộc blocking:/suggestion:/nit: + diễn đạt storageState & test.extend", minutes: 60 },
  { day: 8, moduleId: "ENG-04", jiraKey: "KAN-23", focusTitle: "Playwright & PR Review: Pass Gate ≥ 80", sessionGoal: "Review 3 lỗi PR diff + giải thích Custom Fixtures -> kéo Done KAN-23", minutes: 60 },
  { day: 9, moduleId: "ENG-05", jiraKey: "KAN-24", focusTitle: "Security & Go/No-Go: Business Impact", sessionGoal: "Dịch IDOR/XSS/HttpOnly sang ngôn ngữ PO + luyện kịch bản No-Go", minutes: 60 },
  { day: 10, moduleId: "ENG-05", jiraKey: "KAN-24", focusTitle: "Security & Go/No-Go: Pass Gate ≥ 80", sessionGoal: "Thi giải thích PO + 3 lượt họp Go/No-Go -> kéo Done KAN-24", minutes: 60 },
  { day: 11, moduleId: "ENG-06", jiraKey: "KAN-25", focusTitle: "Sprint Grooming: Shift-Left Questions", sessionGoal: "Thuộc 8 từ vựng Grooming + bộ câu hỏi 5 trục cho User Story", minutes: 60 },
  { day: 12, moduleId: "ENG-06", jiraKey: "KAN-25", focusTitle: "Sprint Grooming: Pass Gate ≥ 80 → Done", sessionGoal: "Đặt ≥5 câu hỏi AI Booking + viết lại 3 câu -> kéo Done KAN-25", minutes: 60 },
  { day: 13, moduleId: "ENG-07", jiraKey: "KAN-26", focusTitle: "Async Writing: BLUF & Diệt Vinglish", sessionGoal: "Thành thạo khung Email BLUF ≤ 150 từ + sửa lỗi Slack Vinglish", minutes: 60 },
  { day: 14, moduleId: "ENG-07", jiraKey: "KAN-26", focusTitle: "Async Writing: Pass Gate ≥ 80 → Done", sessionGoal: "Thi Email Sign-off ≤ 150 từ + sửa 4 câu Slack -> kéo Done KAN-26", minutes: 60 },
  { day: 15, moduleId: "ENG-08", jiraKey: "KAN-27", focusTitle: "Capstone Prep: 90s Pitch & 2 STAR Stories", sessionGoal: "Luyện nhuần nhuyễn 90s Pitch + walkthrough playwright-demo + STAR", minutes: 60 },
  { day: 16, moduleId: "ENG-08", jiraKey: "KAN-27", focusTitle: "Capstone Mock Interview ≥ 80 → Done!", sessionGoal: "Phỏng vấn 5 câu toàn diện -> kéo Done KAN-27 & hoàn tất lộ trình!", minutes: 60 },
];
