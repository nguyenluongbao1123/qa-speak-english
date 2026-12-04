import { LearningModule } from "@/types/curriculum";

const JIRA_BROWSE = "https://luongbaonguyen12.atlassian.net/browse";

export const MODULES_PART_1: LearningModule[] = [
  {
    id: "ENG-01",
    jiraKey: "KAN-20",
    jiraUrl: `${JIRA_BROWSE}/KAN-20`,
    title: "Giao tiếp Daily Stand-up & Báo cáo Tiến độ QA (Agile/Scrum)",
    shortTitle: "Daily Stand-up & QA Progress",
    phaseId: "phase-1",
    phaseLabel: "Phase 1 · Daily Core",
    priority: "High",
    defaultJiraStatus: "In Progress",
    labels: ["english-it-roadmap", "phase-1-daily", "speaking"],
    recommendedDays: "Ngày 1–2",
    goal: "Trình bày gọn gàng bản cập nhật Daily Stand-up trong 45–60 giây (Yesterday / Today / Blockers), báo cáo tỷ lệ pass/fail, tiến độ regression và nêu rõ blocker mà không lan man hay dịch từng chữ từ tiếng Việt.",
    passCondition: "Đạt ≥ 80/100 điểm và không mắc lỗi diễn đạt gây hiểu nhầm tiến độ.",
    vocab: [
      {
        id: "v-01-1",
        term: "regression cycle",
        ipa: "/rɪˈɡreʃ.ən ˈsaɪ.kəl/",
        viMeaning: "Chu kỳ kiểm thử hồi quy (đảm bảo code mới không phá tính năng cũ)",
        example: "We're wrapping up the API regression cycle before the release freeze.",
        category: "Daily QA",
      },
      {
        id: "v-01-2",
        term: "smoke suite",
        ipa: "/smoʊk swiːt/",
        viMeaning: "Bộ test kiểm tra nhanh luồng cốt lõi sau khi deploy",
        example: "The smoke suite passed 100% right after staging deployment.",
        category: "Daily QA",
      },
      {
        id: "v-01-3",
        term: "pass rate",
        ipa: "/pæs reɪt/",
        viMeaning: "Tỷ lệ test case đạt yêu cầu",
        example: "Yesterday's EDI 837/835 regression finished with a 98% pass rate.",
        category: "Metrics",
      },
      {
        id: "v-01-4",
        term: "flaky test",
        ipa: "/ˈfleɪ.ki test/",
        viMeaning: "Test chập chờn lúc pass lúc fail dù code không đổi",
        example: "One checkout test was flaky due to a race condition on CI.",
        category: "Automation",
      },
      {
        id: "v-01-5",
        term: "blocked by",
        ipa: "/blɑːkt baɪ/",
        viMeaning: "Đang bị chặn tiến độ bởi nguyên nhân/ticket nào đó",
        example: "I'm currently blocked by missing Tenant B test credentials.",
        category: "Stand-up",
      },
      {
        id: "v-01-6",
        term: "staging environment",
        ipa: "/ˈsteɪ.dʒɪŋ ɪnˈvaɪ.rən.mənt/",
        viMeaning: "Môi trường staging (giống production để QA kiểm thử)",
        example: "The staging environment has been returning 503 errors since 9 AM.",
        category: "Environment",
      },
      {
        id: "v-01-7",
        term: "retest",
        ipa: "/ˌriːˈtest/",
        viMeaning: "Kiểm thử lại lỗi sau khi Dev đã fix",
        example: "Today I'll retest the two medium billing defects fixed yesterday.",
        category: "Daily QA",
      },
      {
        id: "v-01-8",
        term: "sign-off",
        ipa: "/ˈsaɪn ɔːf/",
        viMeaning: "Xác nhận chấp thuận / chốt đạt chuẩn để release",
        example: "We're on track for QA sign-off by 4 PM today.",
        category: "Release",
      },
      {
        id: "v-01-9",
        term: "on track / at risk",
        ipa: "/ɑːn træk / æt rɪsk/",
        viMeaning: "Đúng tiến độ / Có nguy cơ trễ deadline",
        example: "E2E coverage is on track, though security retesting is at risk without staging access.",
        category: "Status",
      },
    ],
    templates: [
      {
        id: "t-01-1",
        label: "Yesterday · Báo cáo việc đã xong",
        context: "Nêu rõ phạm vi + con số cụ thể (pass rate / số bug log)",
        english:
          "Yesterday, I completed the API regression for the EDI 837/835 module with a 100% pass rate and logged two medium defects.",
        viNote: "Dùng thì quá khứ đơn (completed, logged), không nói 'Yesterday I have done'.",
      },
      {
        id: "t-01-2",
        label: "Today · Kế hoạch hôm nay",
        context: "Tập trung 1–2 việc chính, ưu tiên automation & retest",
        english:
          "Today, I'll focus on automating the Order-to-Inventory sync flow and retesting the fixes from yesterday.",
        viNote: "Cụm 'focus on + V-ing' cực tự nhiên và chuyên nghiệp.",
      },
      {
        id: "t-01-3",
        label: "Blocker · Nêu vướng mắc + gọi đúng người",
        context: "Nêu triệu chứng, tác động và tag người hỗ trợ sau stand-up",
        english:
          "One blocker on my side: the staging gateway is returning 503 errors, so E2E execution is currently paused. @Dev, could you take a look after stand-up?",
        viNote: "Luôn kèm tác động ('so E2E execution is paused') và lời mời xử lý offline ('after stand-up').",
      },
    ],
    vinglishFixes: [
      {
        id: "vf-01-1",
        vinglish: "Yesterday I already finish test API and have 2 bugs.",
        native: "Yesterday, I completed API testing and logged two defects.",
        why: "Tránh 'already finish' và 'have bugs'; dùng 'completed' + 'logged defects/bugs'.",
      },
      {
        id: "vf-01-2",
        vinglish: "Today I will continue to test again the bug dev fixed.",
        native: "Today, I'll retest the fixes that dev pushed yesterday.",
        why: "Không dịch 'test lại' thành 'test again'; dùng trực tiếp động từ 'retest' hoặc 'verify the fix'.",
      },
      {
        id: "vf-01-3",
        vinglish: "I am stuck because server die, cannot test.",
        native: "I'm blocked because the staging environment is down, so testing is currently paused.",
        why: "'server die' là Vinglish nặng; dùng 'environment is down' / 'returning 503s' + 'blocked'.",
      },
    ],
    dailyPlan60m: [
      {
        id: "dp-01-1",
        title: "Nghe & Shadow 9 từ vựng cốt lõi",
        minutes: 10,
        activity: "Bấm loa nghe phát âm từng thuật ngữ (regression cycle, smoke suite, flaky test...) và đọc nhại theo 2 lần.",
        targetTab: "study",
      },
      {
        id: "dp-01-2",
        title: "Học thuộc khung Yesterday / Today / Blocker",
        minutes: 15,
        activity: "Đọc to 3 mẫu câu chuẩn + sửa 3 lỗi Vinglish hay gặp khi đứng họp Daily.",
        targetTab: "study",
      },
      {
        id: "dp-01-3",
        title: "Luyện nói Stand-up bấm giờ 60 giây",
        minutes: 15,
        activity: "Bật Mic nói 3 lượt liên tiếp bản cập nhật công việc thật của bạn trong 45–60s không đọc giấy.",
        targetTab: "drills",
      },
      {
        id: "dp-01-4",
        title: "Làm bài Test Pass Gate ENG-01 (≥ 80/100)",
        minutes: 20,
        activity: "Hoàn thành đủ 3 phần: Dịch 3 câu + Stand-up 60s + 2 câu hỏi Scrum Master để mở khóa kéo Done KAN-20.",
        targetTab: "test",
      },
    ],
    testParts: [
      {
        id: "p-01-1",
        title: "Phần 1: Dịch tự nhiên 3 câu báo cáo QA (Không Vinglish)",
        maxScore: 30,
        type: "translation",
        instructions:
          "Dịch 3 câu báo cáo tiến độ dưới đây sang tiếng Anh công sở IT tự nhiên. Có thể gõ hoặc bấm Mic để đọc trực tiếp.",
        translations: [
          {
            id: "tr-01-1",
            vi: "Hôm qua tôi đã chạy xong bộ smoke suite trên môi trường staging với tỷ lệ pass đạt 95% và tạo 1 ticket lỗi mức độ trung bình.",
            hint: "Dùng: completed / ran the smoke suite, staging environment, 95% pass rate, logged a medium defect/bug.",
            reference:
              "Yesterday, I completed the smoke suite on the staging environment with a 95% pass rate and logged one medium defect.",
            keywords: ["yesterday", "smoke", "staging", "95%", "pass rate", "logged", "medium"],
            vinglishTraps: ["already finish", "make 1 ticket", "have 1 bug"],
          },
          {
            id: "tr-01-2",
            vi: "Hôm nay tôi sẽ kiểm thử lại bản vá cho luồng thanh toán và điều tra 2 bài test Playwright đang bị chập chờn trên CI.",
            hint: "Dùng: retest / verify the fix, checkout/payment flow, investigate, flaky Playwright tests on CI.",
            reference:
              "Today, I'll retest the fix for the payment flow and investigate two flaky Playwright tests on CI.",
            keywords: ["today", "retest", "fix", "payment", "investigate", "flaky", "ci"],
            vinglishTraps: ["test again", "sometimes pass sometimes fail"],
          },
          {
            id: "tr-01-3",
            vi: "Nhìn chung tiến độ QA sign-off cho bản release thứ Sáu vẫn đúng kế hoạch, nhưng phần test E2E đang có rủi ro nếu API chưa ổn định.",
            hint: "Dùng: on track for QA sign-off, Friday's release, at risk, unstable API.",
            reference:
              "Overall, we're on track for QA sign-off for Friday's release, though E2E testing is at risk if the API remains unstable.",
            keywords: ["on track", "sign-off", "release", "e2e", "at risk", "api"],
            vinglishTraps: ["still ok schedule", "danger if api error"],
          },
        ],
        rubricFocus: [
          "Đúng thì (Past Simple cho Yesterday, will/going to cho Today)",
          "Dùng đúng thuật ngữ QA (smoke suite, pass rate, retest, flaky, on track/at risk)",
          "Không dính lỗi Vinglish (already finish, test again, server die)",
        ],
      },
      {
        id: "p-01-2",
        title: "Phần 2: Trình bày Daily Stand-up 45–60 giây",
        maxScore: 40,
        type: "writing",
        instructions:
          "Viết hoặc bấm Mic nói 1 bản Daily Stand-up hoàn chỉnh (45–60s, khoảng 65–115 từ) cho đúng tình huống Jira KAN-20.",
        scenarioContext:
          "Tình huống: (1) Hôm qua hoàn thành test EDI 850/810, (2) Hôm nay chạy kiểm thử bảo mật XSS & IDOR, (3) Đang bị block vì chưa có tài khoản test cho Tenant B.",
        writingPrompts: [
          {
            id: "w-01-standup",
            label: "Bản Daily Stand-up của bạn (Yesterday / Today / Blocker)",
            prompt:
              "Nêu đủ 3 phần: Yesterday (EDI 850/810), Today (XSS & IDOR), Blocker (thiếu tài khoản Tenant B + đề xuất hành động).",
            placeholder:
              "Yesterday, I completed testing for the EDI 850/810 flow... Today, I'll focus on... One blocker on my side...",
            minWords: 45,
            maxWords: 135,
            timerSeconds: 60,
            requiredConcepts: [
              "yesterday",
              "850",
              "810",
              "today",
              "xss",
              "idor",
              "block",
              "tenant b",
            ],
            sampleAnswer:
              "Good morning everyone. Yesterday, I completed the regression testing for the EDI 850 and 810 invoice flow with a 100% pass rate and updated our Postman contract suite. Today, I'll focus on executing security test cases covering Stored XSS and multi-tenant IDOR scenarios. One blocker on my side: I don't have a test account provisioned for Tenant B yet, so cross-tenant IDOR verification is currently paused. @Backend/DevOps, could you help provision that account after stand-up so we stay on track for sign-off? Thanks!",
          },
        ],
        rubricFocus: [
          "Đủ 3 phần rõ ràng: Yesterday / Today / Blocker",
          "Đủ dữ kiện tình huống: EDI 850/810, XSS & IDOR, thiếu Tenant B account",
          "Súc tích 45–60 giây, có call-to-action rõ ràng cho blocker",
        ],
      },
      {
        id: "p-01-3",
        title: "Phần 3: 2 Câu hỏi Follow-up bất ngờ từ Scrum Master",
        maxScore: 30,
        type: "writing",
        instructions:
          "Trả lời trực tiếp bằng tiếng Anh (2–4 câu mỗi câu hỏi) một cách bình tĩnh, rõ ràng và mang tính giải pháp.",
        writingPrompts: [
          {
            id: "w-01-sm1",
            label: "Scrum Master hỏi #1",
            prompt:
              "\"If Tenant B credentials aren't ready until tomorrow morning, will that put our Friday release sign-off at risk?\"",
            placeholder:
              "Trả lời rõ mức độ rủi ro (at risk hay still on track) + phương án xử lý song song...",
            minWords: 18,
            requiredConcepts: ["risk", "sign-off", "xss", "tenant b"],
            sampleAnswer:
              "It puts our security sign-off slightly at risk, since cross-tenant IDOR is a high-priority release gate. However, I can execute all single-tenant XSS and API validation tests today in parallel, so as soon as Tenant B credentials are ready tomorrow morning, I'll need about two hours to complete IDOR testing and keep Friday's release on track.",
          },
          {
            id: "w-01-sm2",
            label: "Scrum Master hỏi #2",
            prompt:
              "\"Can you unblock yourself by using a mock or local seed user instead of waiting for staging Tenant B?\"",
            placeholder:
              "Trả lời khách quan: phần nào test local được, phần nào bắt buộc phải verify trên staging...",
            minWords: 18,
            requiredConcepts: ["local", "staging", "verify", "idor"],
            sampleAnswer:
              "Good suggestion — I can start drafting and running the Playwright IDOR scripts against a local seeded Tenant B user today to save time. That said, we'll still need a quick verification pass on staging to validate the real gateway and RBAC configuration before final sign-off.",
          },
        ],
        rubricFocus: [
          "Trả lời thẳng vào trọng tâm (Yes/No/Partially + lý do)",
          "Đề xuất giải pháp chủ động (chạy song song, test local trước rồi verify staging)",
          "Ngữ điệu hợp tác, chuyên nghiệp kiểu Senior QA",
        ],
      },
    ],
  },
  {
    id: "ENG-02",
    jiraKey: "KAN-21",
    jiraUrl: `${JIRA_BROWSE}/KAN-21`,
    title: "Báo cáo Lỗi (Bug Triage), Tái hiện & Thương lượng với Dev/PM",
    shortTitle: "Bug Triage & Dev/PM Pushback",
    phaseId: "phase-1",
    phaseLabel: "Phase 1 · Daily Core",
    priority: "High",
    defaultJiraStatus: "To Do",
    labels: ["bug-triage", "english-it-roadmap", "phase-1-daily"],
    recommendedDays: "Ngày 3–4",
    goal: "Mô tả lỗi mạch lạc (Expected vs Actual, Repro Steps, Impact), phân biệt rõ Severity vs Priority, và phản biện lịch sự nhưng kiên quyết khi Dev nói \"It works on my machine\" hoặc PM muốn đẩy lỗi nghiêm trọng sang sprint sau.",
    passCondition: "Đạt ≥ 80/100 điểm về độ rõ ràng, bằng chứng kỹ thuật và thái độ hợp tác chuyên nghiệp.",
    vocab: [
      {
        id: "v-02-1",
        term: "consistently reproducible",
        ipa: "/kənˈsɪs.tənt.li ˌriː.prəˈduː.sə.bəl/",
        viMeaning: "Tái hiện được ổn định 100% (lần nào làm cũng ra lỗi)",
        example: "This truncation defect is consistently reproducible on staging.",
        category: "Repro",
      },
      {
        id: "v-02-2",
        term: "intermittent",
        ipa: "/ˌɪn.tərˈmɪt.ənt/",
        viMeaning: "Lỗi chập chờn, lúc xảy ra lúc không",
        example: "At first it looked intermittent, but we narrowed it down to IDs over 12 characters.",
        category: "Repro",
      },
      {
        id: "v-02-3",
        term: "root cause",
        ipa: "/ruːt kɔːz/",
        viMeaning: "Nguyên nhân gốc rễ của lỗi",
        example: "Let's check the parser logs to isolate the root cause.",
        category: "Debug",
      },
      {
        id: "v-02-4",
        term: "workaround",
        ipa: "/ˈwɜːrk.ə.raʊnd/",
        viMeaning: "Cách xử lý tạm thời để lách lỗi (không phải bản vá gốc)",
        example: "There's no safe manual workaround because downstream clearinghouses auto-reject the claim.",
        category: "Triage",
      },
      {
        id: "v-02-5",
        term: "edge case",
        ipa: "/edʒ keɪs/",
        viMeaning: "Trường hợp biên ít gặp nhưng dễ gây hỏng hệ thống",
        example: "It's an edge case for long alphanumeric Subscriber IDs, yet it impacts 12% of Medicare claims.",
        category: "QA",
      },
      {
        id: "v-02-6",
        term: "regression bug",
        ipa: "/rɪˈɡreʃ.ən bʌɡ/",
        viMeaning: "Lỗi hồi quy (tính năng cũ vốn chạy tốt nay bị hỏng do code mới)",
        example: "This is a regression bug introduced after the EDI parser refactor.",
        category: "Severity",
      },
      {
        id: "v-02-7",
        term: "blocking issue",
        ipa: "/ˈblɑː.kɪŋ ˈɪʃ.uː/",
        viMeaning: "Lỗi chặn release / không thể go-live khi chưa sửa",
        example: "Because it causes silent billing corruption, I recommend treating it as a blocking issue.",
        category: "Priority",
      },
      {
        id: "v-02-8",
        term: "narrow down",
        ipa: "/ˈnær.oʊ daʊn/",
        viMeaning: "Khoanh vùng, thu hẹp nguyên nhân lỗi",
        example: "I've narrowed it down to the NM109 serialization step in the 837P generator.",
        category: "Debug",
      },
      {
        id: "v-02-9",
        term: "attach trace/logs",
        ipa: "/əˈtætʃ treɪs lɔːɡz/",
        viMeaning: "Đính kèm file Playwright trace, HAR hoặc server logs",
        example: "I've attached the Playwright trace and HAR log directly to the Jira ticket.",
        category: "Evidence",
      },
    ],
    templates: [
      {
        id: "t-02-1",
        label: "Báo lỗi khách quan (Không đổ lỗi cá nhân)",
        context: "Tập trung vào hành vi hệ thống: Expected vs Actual",
        english:
          "I noticed an issue when submitting an order without Prior Authorization — the stock still deducts instead of returning 422.",
        viNote: "Không nói 'Your code is wrong'. Hãy dùng 'I noticed an issue when...'.",
      },
      {
        id: "t-02-2",
        label: "Khi Dev nói \"Works on my machine\"",
        context: "Đưa bằng chứng khách quan (trace/HAR/env) + mời huddle ngắn 5 phút",
        english:
          "I can reproduce it consistently on staging. I've attached the Playwright trace and HAR log to the ticket — happy to hop on a quick 5-minute huddle to walk through it.",
        viNote: "Câu 'happy to hop on a quick 5-minute huddle' vừa mềm mỏng vừa giải quyết cực nhanh.",
      },
      {
        id: "t-02-3",
        label: "Thương lượng mức độ ưu tiên với PM",
        context: "Quy đổi lỗi kỹ thuật sang tác động khách hàng/doanh thu",
        english:
          "From a user-impact perspective, this causes silent data corruption in billing, so I strongly recommend treating it as a release blocker.",
        viNote: "PM luôn lắng nghe 'user-impact perspective' và 'silent data corruption / billing impact'.",
      },
    ],
    vinglishFixes: [
      {
        id: "vf-02-1",
        vinglish: "Your code has bug, it cut the ID string.",
        native: "I noticed the EDI generator truncates the NM109 Subscriber ID past 10 characters.",
        why: "Dùng từ chuẩn kỹ thuật 'truncates' và mô tả hành vi hệ thống thay vì chỉ trích 'your code'.",
      },
      {
        id: "vf-02-2",
        vinglish: "No, I tested already, it really error on my side!",
        native: "I'm able to reproduce it consistently on staging — let's compare environment configs and check the attached HAR log.",
        why: "Tránh đôi co cảm tính; dẫn chứng bằng môi trường + log/trace.",
      },
      {
        id: "vf-02-3",
        vinglish: "Cannot release, this bug is very dangerous.",
        native: "I strongly recommend holding the release because this defect causes rejected insurance claims and revenue delay.",
        why: "Giải thích rõ TẠI SAO nguy hiểm (business impact) thay vì chỉ nói 'very dangerous'.",
      },
    ],
    dailyPlan60m: [
      {
        id: "dp-02-1",
        title: "Học 9 thuật ngữ Bug Triage & phát âm chuẩn",
        minutes: 10,
        activity: "Luyện đọc consistently reproducible, intermittent, narrow down, workaround, blocking issue.",
        targetTab: "study",
      },
      {
        id: "dp-02-2",
        title: "Luyện giọng phản biện lịch sự với Dev & PM",
        minutes: 15,
        activity: "Shadow 3 mẫu câu thương lượng + ghi nhớ khác biệt Severity (mức độ kỹ thuật) vs Priority (độ gấp kinh doanh).",
        targetTab: "study",
      },
      {
        id: "dp-02-3",
        title: "Soạn nháp cấu trúc Bug Report chuẩn Jira",
        minutes: 15,
        activity: "Tập tóm tắt lỗi NM109 theo 5 mục: Summary, Steps to Reproduce, Expected, Actual, Business Impact.",
        targetTab: "drills",
      },
      {
        id: "dp-02-4",
        title: "Thi Pass Gate ENG-02 (Bug Report + 3 lượt Roleplay)",
        minutes: 20,
        activity: "Viết Bug Report EDI NM109 và đối đáp trực tiếp 3 lượt với Dev & PM để đạt ≥ 80/100.",
        targetTab: "test",
      },
    ],
    testParts: [
      {
        id: "p-02-1",
        title: "Phần 1: Viết Bug Report tiếng Anh — Lỗi EDI 837P NM109",
        maxScore: 40,
        type: "writing",
        instructions:
          "Viết một Bug Report đầy đủ bằng tiếng Anh (có đủ 5 mục: Summary, Steps to Reproduce, Expected Result, Actual Result, Impact) cho lỗi cắt xén (truncation) trường NM109 Subscriber ID trên bản tin EDI 837P.",
        scenarioContext:
          "Bối cảnh: Khi tạo claim EDI 837P với Subscriber ID dài > 10 ký tự (ví dụ SUB9876543210), hệ thống cắt mất các ký tự sau vị trí thứ 10 ở segment NM109 trên môi trường staging, khiến clearinghouse từ chối claim.",
        writingPrompts: [
          {
            id: "w-02-bug",
            label: "Jira Bug Report (Summary / Steps / Expected / Actual / Impact)",
            prompt:
              "Ghi rõ đủ 5 phần bằng tiếng Anh súc tích, khách quan, kèm môi trường/bằng chứng (staging, trace/payload).",
            placeholder:
              "Summary: [EDI 837P] NM109 Subscriber ID truncated when exceeding 10 characters\n\nSteps to Reproduce:\n1. ...\n\nExpected Result:\n...\n\nActual Result:\n...\n\nImpact:\n...",
            minWords: 55,
            requiredConcepts: [
              "summary",
              "steps",
              "expected",
              "actual",
              "impact",
              "nm109",
              "837",
              "truncat",
            ],
            sampleAnswer:
              "Summary: [EDI 837P] NM109 Subscriber ID is truncated beyond 10 characters on Staging\n\nSteps to Reproduce:\n1. Create a professional claim with Subscriber ID 'SUB9876543210' (13 chars).\n2. Trigger POST /api/edi/837p/generate on staging.\n3. Inspect the NM1*IL segment in the generated X12 payload.\n\nExpected Result:\nNM109 preserves the full 13-character Subscriber ID ('SUB9876543210') per X12 837P specs.\n\nActual Result:\nNM109 is silently truncated to 10 characters ('SUB9876543'), with HTTP 200 returned.\n\nImpact:\nHigh Severity / Release Blocker — causes silent billing data corruption and automatic claim rejections by downstream clearinghouses. Attached: Playwright trace, HAR log, and raw 837P payload.",
          },
        ],
        rubricFocus: [
          "Đầy đủ 5 phần chuẩn: Summary, Steps, Expected, Actual, Impact",
          "Dùng đúng từ kỹ thuật: truncate/truncation, NM109, EDI 837P, staging",
          "Nêu rõ Business Impact (claim rejection / billing data corruption) và đính kèm bằng chứng",
        ],
      },
      {
        id: "p-02-2",
        title: "Phần 2: Đóng vai họp Bug Triage (3 lượt với Dev & PM)",
        maxScore: 60,
        type: "roleplay",
        roleplayPersona:
          "Backend Developer (defensive: 'Works on my machine') và Product Manager (rushing release: 'Can we ship with a workaround?')",
        instructions:
          "Phản hồi lần lượt 3 lượt hội thoại trong cuộc họp Bug Triage. Giữ thái độ hợp tác, dựa trên dữ liệu/trace và kiên quyết bảo vệ chất lượng release.",
        roleplayTurns: [
          {
            speaker: "Alex (Backend Dev)",
            role: "Developer",
            message:
              "Hey Bao, I just pulled your ticket on NM109, but honestly it works fine on my local machine. My unit tests pass with a 15-character ID. Are you sure your test data on staging isn't malformed?",
            hint: "Phản hồi khách quan: xác nhận tái hiện ổn định trên staging, chỉ ra đã đính kèm Playwright trace/HAR + raw payload, đề xuất huddle 5 phút so sánh config/DB column length giữa local & staging.",
            expectedKeywords: ["staging", "reproduc", "trace", "har", "huddle", "config"],
            sampleReply:
              "Thanks for checking quickly, Alex. I can reproduce it consistently on staging with clean test data — I've attached the Playwright trace, HAR log, and generated 837P payload to the ticket. Since it passes locally, it might be an environment config or staging DB column-length difference. Happy to hop on a quick 5-minute huddle right after triage to narrow it down together.",
          },
          {
            speaker: "Sarah (Product Manager)",
            role: "PM",
            message:
              "Okay, even if it happens on staging, our client demo is tomorrow morning. Can we just ship with a workaround — maybe tell ops to keep IDs under 10 characters — and push this fix to next sprint?",
            hint: "Phản biện lịch sự dựa trên rủi ro kinh doanh: Subscriber ID do hãng bảo hiểm cấp (ops không tự rút ngắn được), lỗi gây silent data corruption / claim rejection — đề xuất đánh dấu release blocker.",
            expectedKeywords: ["workaround", "impact", "claim", "reject", "blocker", "corrupt"],
            sampleReply:
              "I understand the demo timeline, Sarah. However, from a user-impact perspective, Subscriber IDs come directly from insurance payers, so ops can't safely shorten them as a workaround. Shipping this would cause silent data corruption and automated claim rejections in production, so I strongly recommend treating it as a release blocker.",
          },
          {
            speaker: "Sarah (Product Manager)",
            role: "PM",
            message:
              "Fair point on payer IDs. If Alex patches the column/parser width today, what's the fastest way you can verify it so we don't miss tomorrow's demo?",
            hint: "Chốt kế hoạch hành động rõ ràng: chạy lại automated Playwright/API regression cho EDI 837P + edge case IDs (10, 15, 20 chars) + cung cấp ETA sign-off rõ ràng.",
            expectedKeywords: ["retest", "regression", "edge case", "eta", "sign-off", "staging"],
            sampleReply:
              "As soon as Alex deploys the fix to staging, I'll immediately retest NM109 with boundary lengths (10, 15, and 20 characters) and run our automated EDI 837P regression suite. It should take about 30 minutes end-to-end, so if the fix lands by 3 PM, I can give QA sign-off well before end of day.",
          },
        ],
        rubricFocus: [
          "Lượt 1: Không đôi co cảm tính, đưa bằng chứng staging/trace/HAR và đề xuất huddle hợp tác",
          "Lượt 2: Giải thích thuyết phục vì sao workaround bất khả thi & tác động billing/claims",
          "Lượt 3: Chốt kế hoạch retest + regression + ETA rõ ràng cho PM",
        ],
      },
    ],
  },
  {
    id: "ENG-03",
    jiraKey: "KAN-22",
    jiraUrl: `${JIRA_BROWSE}/KAN-22`,
    title: "Giao tiếp Kỹ thuật về API, HL7/EDI, Database & Đọc Log Lỗi",
    shortTitle: "API, HL7/EDI, DB & Error Logs",
    phaseId: "phase-2",
    phaseLabel: "Phase 2 · Technical Depth",
    priority: "High",
    defaultJiraStatus: "To Do",
    labels: ["api-edi", "english-it-roadmap", "phase-2-technical"],
    recommendedDays: "Ngày 5–6",
    goal: "Trao đổi trôi chảy với Backend Engineer nước ngoài về HTTP status codes, cấu trúc payload JSON / HL7 / X12 EDI, lỗi database, và đọc chuẩn tên ký tự đặc biệt khi share màn hình debug.",
    passCondition: "Đạt ≥ 80/100 điểm và dùng chuẩn xác thuật ngữ HTTP / HL7 / EDI.",
    vocab: [
      {
        id: "v-03-1",
        term: "| (pipe) · ~ (tilde) · * (asterisk) · ^ (caret)",
        ipa: "/paɪp/ · /ˈtɪl.də/ · /ˈæs.tər.ɪsk/ · /ˈkær.ət/",
        viMeaning: "4 ký tự phân tách cốt lõi của HL7 v2 (| ^ ~) và X12 EDI (* ~)",
        example: "In HL7, fields are separated by a pipe and components by a caret; in X12 EDI, elements use an asterisk and segments end with a tilde.",
        category: "Symbols",
      },
      {
        id: "v-03-2",
        term: "contract mismatch",
        ipa: "/ˈkɑːn.trækt ˈmɪs.mætʃ/",
        viMeaning: "Sai lệch hợp đồng API giữa response thực tế và OpenAPI/Schema",
        example: "Our Postman suite caught a contract mismatch where totalAmount changed from number to string.",
        category: "API",
      },
      {
        id: "v-03-3",
        term: "schema validation",
        ipa: "/ˈskiː.mə ˌvæl.əˈdeɪ.ʃən/",
        viMeaning: "Kiểm tra cấu trúc, kiểu dữ liệu và trường bắt buộc của payload",
        example: "The gateway rejected the request during schema validation with HTTP 400.",
        category: "API",
      },
      {
        id: "v-03-4",
        term: "idempotent",
        ipa: "/ˌaɪ.demˈpoʊ.tənt/",
        viMeaning: "Tính lũy đẳng (gọi lặp lại nhiều lần không tạo bản ghi/giao dịch trùng)",
        example: "Retrying the EDI 850 submission must be idempotent so we don't double-deduct inventory.",
        category: "Backend",
      },
      {
        id: "v-03-5",
        term: "payload truncation",
        ipa: "/ˈpeɪ.loʊd trʌŋˈkeɪ.ʃən/",
        viMeaning: "Cắt xén dữ liệu gói tin (do giới hạn cột DB hoặc buffer)",
        example: "Payload truncation on NM109 silently broke payer matching.",
        category: "EDI",
      },
      {
        id: "v-03-6",
        term: "acknowledgment (ACK / MSA|AE)",
        ipa: "/əkˈnɑː.lɪdʒ.mənt/",
        viMeaning: "Bản tin phản hồi xác nhận trong HL7 (AA: Accept, AE: Application Error, AR: Reject)",
        example: "The HL7 receiver returned an MSA-pipe-AE acknowledgment due to an unmasked SSN.",
        category: "HL7",
      },
      {
        id: "v-03-7",
        term: "3-way match variance",
        ipa: "/θriː-weɪ mætʃ ˈver.i.əns/",
        viMeaning: "Chênh lệch đối soát 3 chiều (PO 850 vs ASN 856 vs Invoice 810)",
        example: "The 810 invoice was placed on hold due to a 3-way match price variance.",
        category: "EDI Supply Chain",
      },
      {
        id: "v-03-8",
        term: "upstream / downstream service",
        ipa: "/ˈʌp.striːm / ˈdaʊn.striːm/",
        viMeaning: "Dịch vụ đầu nguồn (gửi dữ liệu vào) / dịch vụ hạ nguồn (nhận dữ liệu ra)",
        example: "The 503 error comes from the downstream payer gateway timing out.",
        category: "Architecture",
      },
    ],
    templates: [
      {
        id: "t-03-1",
        label: "Giải thích lỗi 422 Business Validation (EDI 837P)",
        context: "Dùng khi JSON/EDI đúng cú pháp nhưng sai logic nghiệp vụ",
        english:
          "The endpoint returned a 422 Unprocessable Entity because the CLM02 total didn't match the sum of the SV1 service lines.",
        viNote: "Nhớ phân biệt 400 (sai syntax/JSON lỗi) vs 422 (đúng syntax nhưng vi phạm rule nghiệp vụ).",
      },
      {
        id: "t-03-2",
        label: "Giải thích 3-Way Match Hold (EDI 810 vs 856)",
        context: "Trao đổi nghiệp vụ chuỗi cung ứng y tế với Dev/BA",
        english:
          "In the 810 Invoice, the invoiced quantity exceeds the shipped quantity on the 856 ASN, so our 3-way match correctly placed it on hold.",
        viNote: "Động từ 'exceeds' và cụm 'placed it on hold' là chuẩn native cho tài chính/ERP.",
      },
      {
        id: "t-03-3",
        label: "Đọc log HL7 khi share màn hình",
        context: "Đọc rõ tên ký tự đặc biệt để Dev nước ngoài nghe hiểu ngay",
        english:
          "Look at line two: M-S-A pipe A-E — the downstream engine rejected the message with code HIPAA_PHI_UNMASKED_SSN_REJECTED because a raw Social Security Number leaked into PID-19.",
        viNote: "Đọc '|' là 'pipe', '_' là 'underscore' (hoặc đọc nối từ khi đọc mã lỗi).",
      },
    ],
    vinglishFixes: [
      {
        id: "vf-03-1",
        vinglish: "The API return error 403 because user not login.",
        native: "The API should return 401 Unauthorized when the user isn't authenticated, and 403 Forbidden when they lack permission.",
        why: "Nhầm kinh điển giữa 401 (chưa xác thực/token hết hạn) và 403 (đã login nhưng không có quyền/RBAC).",
      },
      {
        id: "vf-03-2",
        vinglish: "It has straight line symbol between MSA and AE.",
        native: "There's a pipe delimiter between MSA and AE.",
        why: "Không gọi '|' là 'straight line' — luôn gọi là 'pipe'!",
      },
      {
        id: "vf-03-3",
        vinglish: "The price in 810 is different with 850 so system stop it.",
        native: "There's a price variance between the 810 Invoice and the 850 PO, so the system placed the invoice on hold.",
        why: "'different with' sai ngữ pháp; dùng 'different from' hoặc chuẩn hơn là 'price variance' + 'placed on hold'.",
      },
    ],
    dailyPlan60m: [
      {
        id: "dp-03-1",
        title: "Phản xạ đọc nhanh 8 ký tự kỹ thuật",
        minutes: 10,
        activity: "Vào tab Luyện nói -> Symbol Speed Read để luyện đọc | ~ * ^ / _ {} [] trong 15 giây không vấp.",
        targetTab: "drills",
      },
      {
        id: "dp-03-2",
        title: "Ôn 3 cặp HTTP Codes & Thuật ngữ HL7/EDI",
        minutes: 15,
        activity: "So sánh 401/403, 400/422, 500/503 và đọc to 3 mẫu câu API/EDI/HL7.",
        targetTab: "study",
      },
      {
        id: "dp-03-3",
        title: "Luyện giải thích log HL7 MSA|AE & EDI 810",
        minutes: 15,
        activity: "Tập nói thành tiếng khi nhìn log: nêu lỗi là gì, segment nào bị lỗi, và hệ thống xử lý thế nào.",
        targetTab: "study",
      },
      {
        id: "dp-03-4",
        title: "Thi Pass Gate ENG-03 (HTTP + Log + 6 câu MCQ)",
        minutes: 20,
        activity: "Hoàn thành 3 phần thi để đạt ≥ 80/100 và sẵn sàng kéo Done KAN-22.",
        targetTab: "test",
      },
    ],
    testParts: [
      {
        id: "p-03-1",
        title: "Phần 1: Phân biệt 3 cặp HTTP Status Codes (kèm ví dụ thật)",
        maxScore: 30,
        type: "writing",
        instructions:
          "Giải thích sự khác nhau bằng tiếng Anh cho từng cặp mã HTTP và cho 1 câu ví dụ thực tế trong dự án QA.",
        writingPrompts: [
          {
            id: "w-03-401-403",
            label: "Cặp 1: 401 Unauthorized vs 403 Forbidden",
            prompt: "Phân biệt authentication (401) và authorization/RBAC (403) kèm 1 ví dụ QA.",
            placeholder:
              "401 means the user is not authenticated (e.g., missing/expired JWT). 403 means authenticated but lacking permission (e.g., Nurse trying to access Admin billing)...",
            minWords: 16,
            requiredConcepts: ["401", "403", "auth", "permission"],
            sampleAnswer:
              "401 Unauthorized means the client isn't authenticated — for example, calling /api/claims with an expired or missing JWT token. 403 Forbidden means the user is authenticated but lacks permission — for example, a Nurse role attempting to view Tenant B's billing records.",
          },
          {
            id: "w-03-400-422",
            label: "Cặp 2: 400 Bad Request vs 422 Unprocessable Entity",
            prompt: "Phân biệt lỗi cú pháp/schema (400) và lỗi nghiệp vụ (422) kèm ví dụ EDI/Order.",
            placeholder:
              "400 is for malformed syntax or missing required fields, whereas 422 means valid syntax but business logic fails (e.g., CLM02 mismatch)...",
            minWords: 16,
            requiredConcepts: ["400", "422", "syntax", "business"],
            sampleAnswer:
              "400 Bad Request indicates malformed syntax or invalid JSON schema, such as a missing required field or wrong data type. 422 Unprocessable Entity means the syntax is valid, but business rules failed — for instance, submitting an 837P claim where CLM02 doesn't equal the sum of SV1 lines.",
          },
          {
            id: "w-03-500-503",
            label: "Cặp 3: 500 Internal Server Error vs 503 Service Unavailable",
            prompt: "Phân biệt crash/unhandled exception (500) và downtime/overload/gateway (503) kèm ví dụ.",
            placeholder:
              "500 is an unexpected server crash or unhandled exception, while 503 means the service is temporarily unavailable or overloaded...",
            minWords: 16,
            requiredConcepts: ["500", "503", "server", "unavailable"],
            sampleAnswer:
              "500 Internal Server Error indicates an unhandled server exception or bug, such as a NullPointerException in the EDI parser. 503 Service Unavailable means the server or downstream gateway is temporarily overloaded or down for maintenance, so the client can retry with backoff.",
          },
        ],
        rubricFocus: [
          "Phân biệt chuẩn xác 401 (authentication) vs 403 (authorization)",
          "Phân biệt chuẩn xác 400 (syntax/schema) vs 422 (semantic/business rule)",
          "Phân biệt chuẩn xác 500 (unhandled server bug) vs 503 (temporary downtime/overload)",
        ],
      },
      {
        id: "p-03-2",
        title: "Phần 2: Đọc & Giải thích Log HL7 và EDI 810",
        maxScore: 40,
        type: "writing",
        instructions:
          "Đọc 2 đoạn log lỗi thực tế dưới đây và giải thích bằng tiếng Anh cho Backend Engineer (nêu rõ mã lỗi, ý nghĩa kỹ thuật, và hướng xử lý).",
        codeLanguage: "log",
        codeSnippet: `# Log 1 — HL7 v2.5.1 ACK Response
MSH|^~\\&|EHR_GW|CLINIC_A|BILLING|PAYER|202612041145||ACK^A01|MSG9021|P|2.5.1
MSA|AE|MSG9021|HIPAA_PHI_UNMASKED_SSN_REJECTED

# Log 2 — EDI 810 3-Way Match Engine
{"invoiceId":"INV-810-442","poRef":"PO-850-119","status":"HELD_PRICE_VARIANCE","poUnitPrice":120.00,"invoicedUnitPrice":138.50,"variancePct":15.42}`,
        writingPrompts: [
          {
            id: "w-03-hl7",
            label: "Giải thích Log 1 (HL7 MSA|AE · HIPAA_PHI_UNMASKED_SSN_REJECTED)",
            prompt:
              "Giải thích MSA|AE là gì, tại sao bị reject, và đội kỹ thuật cần kiểm tra gì?",
            placeholder:
              "The HL7 ACK returned MSA pipe AE (Application Error) for message MSG9021 because an unmasked SSN (PHI) violated HIPAA Safe-Harbor rules...",
            minWords: 22,
            requiredConcepts: ["msa", "ae", "hipaa", "ssn", "unmasked", "reject"],
            sampleAnswer:
              "In Log 1, the downstream billing engine returned an HL7 ACK with MSA-pipe-AE (Application Error) referencing message ID MSG9021. The error code HIPAA_PHI_UNMASKED_SSN_REJECTED indicates that an unmasked Social Security Number leaked in the payload, violating HIPAA PHI masking rules. We should verify our sanitization filter on the PID segment before retrying.",
          },
          {
            id: "w-03-edi810",
            label: "Giải thích Log 2 (EDI 810 · HELD_PRICE_VARIANCE)",
            prompt:
              "Giải thích vì sao Invoice INV-810-442 bị hold so với PO-850-119 và cách verify đây là expected behavior hay bug.",
            placeholder:
              "Invoice INV-810-442 was placed on hold with HELD_PRICE_VARIANCE because the invoiced unit price ($138.50) exceeds the PO 850 price ($120.00) by 15.42%...",
            minWords: 22,
            requiredConcepts: ["810", "850", "variance", "hold", "120", "138.50"],
            sampleAnswer:
              "In Log 2, EDI 810 invoice INV-810-442 was automatically placed on hold with status HELD_PRICE_VARIANCE during 3-way matching against PO-850-119. The invoiced unit price ($138.50) exceeds the PO unit price ($120.00) by 15.42%, which is above our tolerance threshold. If that threshold is e.g. 5%, this hold is expected behavior and awaits AP approval rather than auto-paying.",
          },
        ],
        rubricFocus: [
          "Hiểu đúng MSA|AE là Application Error trên HL7 ACK + nguyên nhân lộ SSN/PHI vi phạm HIPAA",
          "Giải thích đúng chênh lệch giá 3-way match ($138.50 vs $120.00 = +15.42%) khiến 810 bị hold",
          "Diễn đạt mạch lạc theo ngôn ngữ Backend/Healthcare QA",
        ],
      },
      {
        id: "p-03-3",
        title: "Phần 3: Trắc nghiệm nhanh 6 tình huống API / Database / EDI",
        maxScore: 30,
        type: "mcq",
        instructions: "Chọn đáp án chuẩn xác nhất cho 6 tình huống giao tiếp kỹ thuật dưới đây (5đ / câu).",
        mcqQuestions: [
          {
            id: "mcq-03-1",
            question: "Khi share màn hình đọc bản tin X12 EDI `NM1*IL*1*DOE*JOHN~`, bạn đọc ký tự `*` và `~` là gì?",
            options: [
              "star and wave",
              "asterisk and tilde",
              "multiply and curve",
              "dot and dash",
            ],
            correctIndex: 1,
            explanation: "Trong X12 EDI, `*` là asterisk (element separator) và `~` là tilde (segment terminator).",
          },
          {
            id: "mcq-03-2",
            question: "Khi gửi trùng 1 request tạo đơn EDI 850 do mạng lag mà hệ thống KHÔNG tạo 2 đơn hàng, tính chất API đó gọi là gì?",
            options: [
              "Contract mismatch",
              "Payload truncation",
              "Idempotent",
              "Backward compatible",
            ],
            correctIndex: 2,
            explanation: "Idempotent (lũy đẳng) nghĩa là gọi lặp lại cùng request nhiều lần vẫn cho kết quả an toàn như gọi 1 lần.",
          },
          {
            id: "mcq-03-3",
            question: "Backend đổi kiểu trường `totalAmount` từ `number` sang `string` mà không báo QA, khiến test Postman fail. Bạn mô tả lỗi này là gì?",
            options: [
              "A breaking contract mismatch",
              "A 503 gateway timeout",
              "A flaky locator",
              "An intermittent race condition",
            ],
            correctIndex: 0,
            explanation: "Thay đổi cấu trúc/kiểu dữ liệu ngoài thỏa thuận OpenAPI là 'breaking contract mismatch'.",
          },
          {
            id: "mcq-03-4",
            question: "Trong HL7 v2 ACK, mã `MSA|AA` khác `MSA|AE` ở điểm nào?",
            options: [
              "AA = Application Accept (thành công); AE = Application Error (lỗi ứng dụng)",
              "AA = Auth Allowed; AE = Auth Expired",
              "AA = Async API; AE = API Exception",
              "AA = Always Active; AE = Auto Escalate",
            ],
            correctIndex: 0,
            explanation: "HL7 MSA-1 codes: AA (Application Accept), AE (Application Error), AR (Application Reject).",
          },
          {
            id: "mcq-03-5",
            question: "User đã đăng nhập bằng role `Nurse` nhưng gọi thẳng `DELETE /api/admin/tenants/2`. Status code đúng phải là gì?",
            options: [
              "400 Bad Request",
              "401 Unauthorized",
              "403 Forbidden",
              "502 Bad Gateway",
            ],
            correctIndex: 2,
            explanation: "User ĐÃ xác thực (authenticated) nhưng thiếu quyền (authorization/RBAC) -> 403 Forbidden.",
          },
          {
            id: "mcq-03-6",
            question: "Cột DB `varchar(10)` khiến chuỗi `SUB9876543210` bị lưu thành `SUB9876543`. Thuật ngữ chính xác cho lỗi này là:",
            options: [
              "Schema drift",
              "Silent payload/data truncation",
              "Deadlock exception",
              "Upstream throttling",
            ],
            correctIndex: 1,
            explanation: "Dữ liệu bị cắt bớt mà không báo lỗi gọi là 'silent data/payload truncation'.",
          },
        ],
        rubricFocus: ["Chấm chính xác 6 câu trắc nghiệm thuật ngữ API/DB/HL7/EDI (5đ/câu)"],
      },
    ],
  },
  {
    id: "ENG-04",
    jiraKey: "KAN-23",
    jiraUrl: `${JIRA_BROWSE}/KAN-23`,
    title: "Thảo luận Playwright Automation, CI/CD & Viết Code Review (PR Comments)",
    shortTitle: "Playwright, CI/CD & PR Review",
    phaseId: "phase-2",
    phaseLabel: "Phase 2 · Technical Depth",
    priority: "High",
    defaultJiraStatus: "To Do",
    labels: ["automation-pr", "english-it-roadmap", "phase-2-technical"],
    recommendedDays: "Ngày 7–8",
    goal: "Giải thích kiến trúc Automation Framework (POM, Custom Fixtures, storageState, CI/CD Gates) và viết bình luận Code Review (PR comments) lịch sự, có tính xây dựng theo chuẩn các đội kỹ thuật quốc tế.",
    passCondition: "Đạt ≥ 80/100 điểm về ngữ điệu review lịch sự và độ chính xác kỹ thuật.",
    vocab: [
      {
        id: "v-04-1",
        term: "blocking: / suggestion: / question: / nit:",
        ipa: "Conventional Comments",
        viMeaning: "4 nhãn PR Review quốc tế giúp phân biệt lỗi bắt buộc sửa vs góp ý nhỏ",
        example: "blocking: Please remove waitForTimeout(3000) to avoid CI flakiness.",
        category: "PR Labels",
      },
      {
        id: "v-04-2",
        term: "encapsulate locators",
        ipa: "/ɪnˈkæp.sjə.leɪt ˈloʊ.keɪ.tərz/",
        viMeaning: "Đóng gói locator vào bên trong Page Object thay vì viết rải rác ở file test",
        example: "Let's encapsulate these locators inside OrderInventoryPage.ts.",
        category: "POM",
      },
      {
        id: "v-04-3",
        term: "web-first assertion",
        ipa: "/web-fɜːrst əˈsɜːr.ʃən/",
        viMeaning: "Assertion tự động retry chờ DOM đạt trạng thái mong muốn trong Playwright",
        example: "Using a web-first assertion like expect(btn).toBeVisible() eliminates arbitrary sleeps.",
        category: "Playwright",
      },
      {
        id: "v-04-4",
        term: "hard wait",
        ipa: "/hɑːrd weɪt/",
        viMeaning: "Chờ cứng (như waitForTimeout(3000)) gây chậm test và dễ flaky trên CI",
        example: "Hard waits mask timing issues and slow down the entire pipeline.",
        category: "Anti-pattern",
      },
      {
        id: "v-04-5",
        term: "race condition",
        ipa: "/reɪs kənˈdɪʃ.ən/",
        viMeaning: "Lỗi tranh chấp thứ tự thực thi khi chạy song song hoặc async",
        example: "Sharing one global order ID across parallel workers creates a race condition.",
        category: "Concurrency",
      },
      {
        id: "v-04-6",
        term: "isolated test state",
        ipa: "/ˈaɪ.sə.leɪ.tɪd test steɪt/",
        viMeaning: "Trạng thái dữ liệu độc lập cho từng test (không phụ thuộc test chạy trước)",
        example: "Each spec should seed its own isolated test state via API fixtures.",
        category: "Architecture",
      },
      {
        id: "v-04-7",
        term: "pin runner version",
        ipa: "/pɪn ˈrʌn.ər ˈvɜːr.ʒən/",
        viMeaning: "Cố định phiên bản máy chạy CI (vd ubuntu-24.04 thay vì ubuntu-latest)",
        example: "Pinning the runner version to ubuntu-24.04 immediately stabilized the build.",
        category: "CI/CD",
      },
      {
        id: "v-04-8",
        term: "pipeline artifact / false negative",
        ipa: "/ˈpaɪp.laɪn ˈɑːr.tə.fækt/",
        viMeaning: "File kết quả build (trace/report) / Báo Pass giả (bỏ lọt bug thật)",
        example: "Swallowing errors in catch blocks risks false negatives; always upload traces as pipeline artifacts.",
        category: "CI/CD",
      },
    ],
    templates: [
      {
        id: "t-04-1",
        label: "blocking: Sửa lỗi Hard Wait gây Flaky",
        context: "Dùng 'Could we...' để góp ý lịch sự nhưng rõ là bắt buộc sửa trước khi merge",
        english:
          "blocking: Could we replace waitForTimeout(3000) with a web-first assertion like expect(locator).toBeVisible() to prevent flakiness on CI?",
        viNote: "Luôn nêu TẠI SAO cần sửa ('to prevent flakiness on CI') và gợi ý giải pháp cụ thể.",
      },
      {
        id: "t-04-2",
        label: "suggestion: Refactor Locator về POM",
        context: "Đề xuất cải thiện khả năng bảo trì theo chuẩn Page Object Model",
        english:
          "suggestion: Let's move this raw selector into OrderInventoryPage.ts so the spec stays aligned with our POM guidelines.",
        viNote: "Dùng 'Let's...' thể hiện tinh thần đồng đội, không ra lệnh.",
      },
      {
        id: "t-04-3",
        label: "Giải thích sự cố CI/CD trong Slack / Stand-up",
        context: "Báo cáo root cause ngắn gọn & cách đã fix",
        english:
          "The CI failed because ubuntu-latest rolled to 26.04; pinning ubuntu-24.04 stabilized the build.",
        viNote: "1 câu duy nhất chứa cả Cause + Fix + Result.",
      },
    ],
    vinglishFixes: [
      {
        id: "vf-04-1",
        vinglish: "Wrong! Don't use waitForTimeout here, fix it.",
        native: "blocking: Could we replace waitForTimeout(3000) with a web-first assertion like expect(locator).toBeVisible() so this stays deterministic on CI?",
        why: "Review code quốc tế không bao giờ dùng giọng mệnh lệnh 'Wrong! Fix it.' — hãy dùng Conventional Comments + câu hỏi gợi mở.",
      },
      {
        id: "vf-04-2",
        vinglish: "Why you put xpath in spec? Put in POM please.",
        native: "suggestion: Let's encapsulate this XPath (or better, switch to getByRole/getByTestId) inside the Page Object to keep the spec maintainable.",
        why: "Tránh 'Why you...' (nghe như chất vấn); gợi ý cả hướng cải thiện tốt hơn (getByRole).",
      },
      {
        id: "vf-04-3",
        vinglish: "storageState help test no need login many times so fast.",
        native: "Reusing storageState lets us authenticate once during global setup and inject the session across workers, significantly cutting execution time.",
        why: "Dùng cấu trúc 'authenticate once... inject the session across workers, cutting execution time'.",
      },
    ],
    dailyPlan60m: [
      {
        id: "dp-04-1",
        title: "Học 4 nhãn Conventional Comments & 8 từ vựng CI/POM",
        minutes: 10,
        activity: "Phân biệt rõ khi nào dùng blocking:, suggestion:, question:, nit:.",
        targetTab: "study",
      },
      {
        id: "dp-04-2",
        title: "Shadow mẫu câu Review PR lịch sự",
        minutes: 15,
        activity: "Đọc to các mẫu câu review + luyện chuyển giọng ra lệnh sang giọng xây dựng ('Could we...', 'Let's...').",
        targetTab: "study",
      },
      {
        id: "dp-04-3",
        title: "Luyện giải thích test.extend & storageState bằng lời",
        minutes: 15,
        activity: "Tập nói 4–5 câu giải thích kiến trúc Custom Fixtures + storageState như đang thuyết trình cho Tech Lead.",
        targetTab: "drills",
      },
      {
        id: "dp-04-4",
        title: "Thi Pass Gate ENG-04 (Review 3 lỗi PR + Giải thích Fixture)",
        minutes: 20,
        activity: "Viết 3 PR comments chuẩn nhãn cho đoạn code lỗi + giải thích test.extend & storageState để đạt ≥ 80/100.",
        targetTab: "test",
      },
    ],
    testParts: [
      {
        id: "p-04-1",
        title: "Phần 1: Review Pull Request Playwright (Viết 3 PR Comments chuẩn nhãn)",
        maxScore: 50,
        type: "pr_review",
        instructions:
          "Đọc đoạn PR test Playwright dưới đây chứa 3 lỗi kinh điển (1. Shared mutable state gây flaky khi chạy song song, 2. Hard wait waitForTimeout(3000), 3. Raw XPath nằm trực tiếp trong spec vi phạm POM + đặt tên biến nhỏ). Viết 3 PR comment tiếng Anh chuẩn nhãn: blocking:, suggestion:, và nit:.",
        codeLanguage: "typescript",
        codeSnippet: `// tests/order-sync.spec.ts (PR #142)
let sharedOrderId = ""; // ❌ Bug 1: Shared mutable state across tests

test("create order", async ({ page }) => {
  await page.goto("/orders");
  await page.locator("//div[@class='main']/button[2]").click(); // ❌ Bug 2: Raw brittle XPath in spec
  await page.waitForTimeout(3000); // ❌ Bug 3: Hard wait causing CI flakiness
  sharedOrderId = await page.locator("#ord-id").innerText();
  const x = await page.locator(".status").textContent(); // ❌ Nit: Unclear variable name 'x'
  expect(x).toBe("Synced");
});

test("verify order in inventory", async ({ page }) => {
  await page.goto(\`/inventory/\${sharedOrderId}\`);
  await expect(page.getByText("Reserved")).toBeVisible();
});`,
        writingPrompts: [
          {
            id: "w-04-blocking",
            label: "Comment #1 (nhãn `blocking:`) — Hard wait hoặc Shared State gây Flaky",
            prompt:
              "Bắt đầu bằng `blocking:` — chỉ rõ rủi ro trên CI và đề xuất thay bằng web-first assertion hoặc isolated state/fixture.",
            placeholder:
              "blocking: Could we remove waitForTimeout(3000) and isolate sharedOrderId per test using a fixture/API seed...",
            minWords: 16,
            requiredConcepts: ["blocking:", "waitfortimeout", "flak", "assertion"],
            sampleAnswer:
              "blocking: Could we replace `waitForTimeout(3000)` with a web-first assertion like `await expect(page.locator('#ord-id')).toBeVisible()`, and avoid mutating `sharedOrderId` across tests? Both patterns introduce race conditions and flakiness when Playwright runs specs in parallel on CI.",
          },
          {
            id: "w-04-suggestion",
            label: "Comment #2 (nhãn `suggestion:`) — Tách raw XPath sang POM",
            prompt:
              "Bắt đầu bằng `suggestion:` — đề xuất đóng gói locator vào Page Object và ưu tiên user-facing locator (`getByRole`/`getByTestId`).",
            placeholder:
              "suggestion: Let's encapsulate the raw XPath selector inside OrderPage.ts and prefer getByRole or getByTestId...",
            minWords: 14,
            requiredConcepts: ["suggestion:", "pom", "xpath", "locator"],
            sampleAnswer:
              "suggestion: Let's encapsulate this brittle raw XPath (`//div[@class='main']/button[2]`) inside `OrderInventoryPage.ts` using a resilient locator like `getByRole('button', { name: 'Create Order' })` so the spec stays aligned with our POM guidelines.",
          },
          {
            id: "w-04-nit",
            label: "Comment #3 (nhãn `nit:`) — Góp ý nhỏ không chặn merge",
            prompt:
              "Bắt đầu bằng `nit:` — góp ý đặt tên biến `x` rõ nghĩa hơn (vd `orderStatus`) hoặc dùng trực tiếp `await expect(...).toHaveText('Synced')`.",
            placeholder:
              "nit: Could we rename `x` to `orderStatus` (or assert directly with `toHaveText`) for better readability?",
            minWords: 10,
            requiredConcepts: ["nit:", "readability"],
            sampleAnswer:
              "nit: Could we rename `x` to `orderStatus` — or even simpler, use `await expect(page.locator('.status')).toHaveText('Synced')` — for better readability and built-in auto-retry?",
          },
        ],
        rubricFocus: [
          "Đúng 3 nhãn chuẩn quốc tế: blocking:, suggestion:, nit:",
          "Bắt đúng 3 lỗi kỹ thuật (hard wait/shared state, raw XPath vi phạm POM, biến x khó đọc)",
          "Ngữ điệu tôn trọng, xây dựng (Could we / Let's), nêu rõ lý do kỹ thuật",
        ],
      },
      {
        id: "p-04-2",
        title: "Phần 2: Giải thích Custom Fixtures (`test.extend`) & `storageState`",
        maxScore: 50,
        type: "writing",
        instructions:
          "Giải thích bằng tiếng Anh (4–6 câu, gõ hoặc bấm Mic nói) cho Tech Lead vì sao kết hợp `test.extend` (Custom Fixtures) và `storageState` giúp framework Playwright nhanh hơn, sạch hơn và dễ bảo trì hơn.",
        writingPrompts: [
          {
            id: "w-04-arch",
            label: "Giải thích kiến trúc `test.extend` & `storageState` (4–6 câu)",
            prompt:
              "Nêu rõ: (1) `storageState` tái sử dụng phiên đăng nhập tránh lặp lại UI login -> tăng tốc CI; (2) `test.extend` tiêm POM & API seed/teardown tự động -> code gọn, isolated test state, dễ bảo trì.",
            placeholder:
              "Using storageState allows us to authenticate once during setup and reuse cookies/tokens across parallel workers... Meanwhile, test.extend custom fixtures...",
            minWords: 45,
            requiredConcepts: [
              "storagestate",
              "test.extend",
              "fixture",
              "login",
              "isolat",
              "maintain",
            ],
            sampleAnswer:
              "Using `storageState` lets us authenticate once in a global setup project and reuse the saved cookies and localStorage across all parallel workers, which dramatically reduces test execution time by skipping repetitive UI logins. Meanwhile, `test.extend` lets us inject pre-initialized Page Objects, authenticated API clients, and per-test data seeding cleanly into each spec. It also guarantees automatic teardown after every test, enforcing isolated test state without boilerplate `beforeEach`/`afterEach` hooks. Together, they keep our specs concise, deterministic on CI, and much easier to maintain as the suite scales.",
          },
        ],
        rubricFocus: [
          "Giải thích đúng lợi ích của storageState (login 1 lần, tái sử dụng session, chạy nhanh hơn)",
          "Giải thích đúng lợi ích của test.extend (dependency injection cho POM/API, automatic teardown, isolated state)",
          "Độ dài 4–6 câu mạch lạc, đúng thuật ngữ Playwright Senior",
        ],
      },
    ],
  },
];
