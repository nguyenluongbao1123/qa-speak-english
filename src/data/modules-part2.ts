import { LearningModule } from "@/types/curriculum";

const JIRA_BROWSE = "https://luongbaonguyen12.atlassian.net/browse";

export const MODULES_PART_2: LearningModule[] = [
  {
    id: "ENG-05",
    jiraKey: "KAN-24",
    jiraUrl: `${JIRA_BROWSE}/KAN-24`,
    title: "Trình bày Rủi ro Bảo mật (OWASP, IDOR, XSS, HIPAA) & Họp Go/No-Go Release",
    shortTitle: "Security Risks & Go/No-Go",
    phaseId: "phase-3",
    phaseLabel: "Phase 3 · Senior Influence",
    priority: "High",
    defaultJiraStatus: "To Do",
    labels: ["english-it-roadmap", "phase-3-senior", "security-hipaa"],
    recommendedDays: "Ngày 9–10",
    goal: "Diễn giải lỗi bảo mật kỹ thuật (IDOR, SQLi, Stored XSS, HttpOnly, Trivy/CodeQL SAST) thành rủi ro kinh doanh (Business Impact) dễ hiểu cho Product Owner / Technical Manager để đưa ra khuyến nghị Go / No-Go thuyết phục.",
    passCondition: "Đạt ≥ 80/100 điểm, lập luận rõ tác động kinh doanh và đề xuất hướng xử lý thực tế.",
    vocab: [
      {
        id: "v-05-1",
        term: "cross-tenant data leakage",
        ipa: "/krɔːs ˈten.ənt ˈdeɪ.tə ˈliː.kɪdʒ/",
        viMeaning: "Rò rỉ dữ liệu chéo giữa các khách hàng/phòng khám (Tenant A xem được của Tenant B)",
        example: "This IDOR defect creates a direct cross-tenant data leakage risk.",
        category: "Security",
      },
      {
        id: "v-05-2",
        term: "horizontal / vertical privilege escalation",
        ipa: "/ˈprɪv.əl.ɪdʒ ˌes.kəˈleɪ.ʃən/",
        viMeaning: "Leo thang đặc quyền ngang (cùng role nhưng sang user/tenant khác) / dọc (Nurse lên Admin)",
        example: "Modifying the URL ID allowed horizontal privilege escalation across clinics.",
        category: "OWASP",
      },
      {
        id: "v-05-3",
        term: "attack vector",
        ipa: "/əˈtæk ˈvek.tər/",
        viMeaning: "Đường tấn công / cách thức kẻ xấu khai thác lỗ hổng",
        example: "An unsanitized patient note field is an easy attack vector for Stored XSS.",
        category: "Security",
      },
      {
        id: "v-05-4",
        term: "blast radius",
        ipa: "/blæst ˈreɪ.di.əs/",
        viMeaning: "Phạm vi ảnh hưởng / mức độ thiệt hại nếu lỗ hổng bị khai thác",
        example: "Without the HttpOnly flag, the blast radius includes full session hijacking for every logged-in staff member.",
        category: "Risk",
      },
      {
        id: "v-05-5",
        term: "mitigation / remediation",
        ipa: "/ˌmɪt.əˈɡeɪ.ʃən / rɪˌmiː.diˈeɪ.ʃən/",
        viMeaning: "Giảm thiểu tạm thời (mitigation) / Vá triệt để tận gốc (remediation)",
        example: "We need full remediation in code, not just a temporary WAF mitigation.",
        category: "DevSecOps",
      },
      {
        id: "v-05-6",
        term: "HIPAA compliance risk",
        ipa: "/ˈhɪp.ə kəmˈplaɪ.əns rɪsk/",
        viMeaning: "Rủi ro vi phạm tuân thủ luật bảo vệ dữ liệu y tế Hoa Kỳ (HIPAA)",
        example: "Exposing PHI across tenants triggers a reportable HIPAA compliance breach.",
        category: "Healthcare",
      },
      {
        id: "v-05-7",
        term: "shift-left security",
        ipa: "/ʃɪft-left sɪˈkjʊr.ə.ti/",
        viMeaning: "Đưa kiểm thử bảo mật lên sớm ngay trong CI/PR (Trivy/CodeQL)",
        example: "Our shift-left security gates caught two High alerts before merge.",
        category: "DevSecOps",
      },
      {
        id: "v-05-8",
        term: "Go / No-Go recommendation · release gate",
        ipa: "/ɡoʊ noʊ-ɡoʊ ˌrek.ə.menˈdeɪ.ʃən/",
        viMeaning: "Khuyến nghị Cho phép hay Dừng phát hành · Cổng kiểm duyệt chất lượng",
        example: "My recommendation is a No-Go until the High CodeQL alert is remediated and re-verified.",
        category: "Release",
      },
    ],
    templates: [
      {
        id: "t-05-1",
        label: "Giải thích IDOR thành Business Impact cho PO",
        context: "Nhấn mạnh đây KHÔNG phải lỗi giao diện nhỏ mà là lỗ hổng bảo mật tuân thủ",
        english:
          "This isn't just a UI glitch — an authenticated user from Tenant A can fetch Tenant B's customer records directly via API, which is a critical IDOR / compliance risk.",
        viNote: "Cấu trúc tương phản 'This isn't just X — ... which is a critical Y' cực kỳ thuyết phục Manager.",
      },
      {
        id: "t-05-2",
        label: "Báo cáo kết quả xử lý CodeQL SAST",
        context: "Thể hiện rõ đã quét, đã vá bằng giải pháp chuẩn, và đưa alert về 0",
        english:
          "CodeQL flagged two High prototype-pollution alerts; we remediated both using Map and a static allowlist, bringing open alerts down to zero.",
        viNote: "Dùng 'flagged' (cảnh báo), 'remediated' (vá), 'bringing open alerts down to zero'.",
      },
      {
        id: "t-05-3",
        label: "Chốt quyết định No-Go thuyết phục",
        context: "Rõ ràng, dứt khoát nhưng dựa trên tiêu chí release gate khách quan",
        english:
          "My recommendation is a No-Go until the High vulnerabilities in the Trivy scan are patched and re-verified.",
        viNote: "Dùng 'My recommendation is a No-Go until...' — đúng giọng cố vấn chất lượng cấp Senior.",
      },
    ],
    vinglishFixes: [
      {
        id: "vf-05-1",
        vinglish: "Hacker can steal cookie because dev forgot HttpOnly.",
        native: "Because the session cookie lacks the HttpOnly flag, a Stored XSS payload could read it via JavaScript and hijack an active user session.",
        why: "Giải thích cơ chế + tác động kinh doanh (session hijacking) thay vì đổ lỗi 'dev forgot'.",
      },
      {
        id: "vf-05-2",
        vinglish: "Trivy has red alert High so we cannot deploy.",
        native: "Our Trivy security gate flagged a High-severity CVE in a production dependency, so my recommendation is a No-Go until it's upgraded and re-scanned.",
        why: "Nói rõ loại cảnh báo (High-severity CVE), chính sách cổng (security gate) và hành động cụ thể.",
      },
    ],
    dailyPlan60m: [
      {
        id: "dp-05-1",
        title: "Học 8 thuật ngữ Security & Release Gate",
        minutes: 10,
        activity: "Luyện phát âm cross-tenant data leakage, blast radius, remediation, HIPAA compliance risk.",
        targetTab: "study",
      },
      {
        id: "dp-05-2",
        title: "Luyện chuyển thuật ngữ Security sang ngôn ngữ PO",
        minutes: 15,
        activity: "Tập giải thích IDOR & Stored XSS + HttpOnly mà KHÔNG dùng jargon khó hiểu với PO không biết code.",
        targetTab: "study",
      },
      {
        id: "dp-05-3",
        title: "Tập dượt kịch bản họp Go / No-Go",
        minutes: 15,
        activity: "Shadow 3 câu mẫu Go/No-Go và chuẩn bị phương án hotfix + re-verify khi PM ép release cuối tuần.",
        targetTab: "drills",
      },
      {
        id: "dp-05-4",
        title: "Thi Pass Gate ENG-05 (Giải thích PO + Roleplay Go/No-Go)",
        minutes: 20,
        activity: "Hoàn thành 2 phần thi để đạt ≥ 80/100 và mở khóa kéo Done KAN-24.",
        targetTab: "test",
      },
    ],
    testParts: [
      {
        id: "p-05-1",
        title: "Phần 1: Giải thích IDOR và Stored XSS + thiếu HttpOnly cho PO",
        maxScore: 40,
        type: "writing",
        instructions:
          "Product Owner không rành code hỏi bạn 2 lỗi này nguy hiểm cỡ nào. Hãy viết/nói lời giải thích ngắn gọn bằng tiếng Anh tập trung vào Business Impact & HIPAA compliance.",
        writingPrompts: [
          {
            id: "w-05-idor",
            label: "1. Giải thích IDOR cho PO không rành code",
            prompt:
              "Giải thích IDOR là gì bằng ví dụ dễ hiểu (Tenant A xem/sửa dữ liệu Tenant B) và hậu quả pháp lý/HIPAA.",
            placeholder:
              "In plain terms, IDOR means a logged-in staff member from Clinic A can simply change a record ID in the URL/API to view Clinic B's private patient records...",
            minWords: 24,
            requiredConcepts: ["tenant", "patient", "hipaa", "id"],
            sampleAnswer:
              "In plain business terms, IDOR is like a hotel keycard that opens other guests' rooms just by changing the room number. An authenticated user from Clinic A can tweak a record ID in the request and access Clinic B's private patient records, creating an immediate cross-tenant data breach and serious HIPAA compliance penalties.",
          },
          {
            id: "w-05-xss",
            label: "2. Giải thích Stored XSS + thiếu cờ `HttpOnly` cho PO",
            prompt:
              "Giải thích chuỗi tấn công: kẻ xấu chèn script độc vào ghi chú -> chạy trên trình duyệt nhân viên khác -> vì thiếu HttpOnly nên bị đánh cắp phiên đăng nhập.",
            placeholder:
              "With Stored XSS, malicious code saved in a form field automatically runs when another staff member opens that page. Because our cookie lacks HttpOnly...",
            minWords: 24,
            requiredConcepts: ["script", "httponly", "cookie", "session"],
            sampleAnswer:
              "With Stored XSS, a malicious script saved inside a normal text field — like a patient note — executes automatically whenever an admin or clinician views that page. Because our session cookie is missing the HttpOnly flag, that script can silently steal the staff member's active login session and take over their account.",
          },
        ],
        rubricFocus: [
          "Ngôn ngữ dễ hiểu với người không rành code (ẩn dụ/ví dụ thực tế)",
          "Nêu bật Business Impact: cross-tenant breach, HIPAA fine, account takeover",
          "Giải thích chuẩn sự kết hợp nguy hiểm giữa Stored XSS và thiếu HttpOnly",
        ],
      },
      {
        id: "p-05-2",
        title: "Phần 2: Roleplay Họp Go / No-Go Release (3 lượt với PM)",
        maxScore: 60,
        type: "roleplay",
        roleplayPersona:
          "Product Manager đang áp lực muốn release gấp chiều thứ Sáu trước cuối tuần bất chấp Trivy & CodeQL đang báo 1 lỗi High.",
        instructions:
          "Đóng vai Senior QA trong cuộc họp Go/No-Go. Trình bày rủi ro thuyết phục, đề xuất phương án vá thực tế và chốt quyết định Go/No-Go có trách nhiệm.",
        roleplayTurns: [
          {
            speaker: "David (PM)",
            role: "Product Manager",
            message:
              "Alright team, functional tests are green! I see Trivy and CodeQL flagged one High alert, but we promised the client a Friday evening launch. Can we just mark this a Go and patch it Monday morning?",
            hint: "Đưa ra khuyến nghị No-Go rõ ràng, giải thích vì sao High security alert vi phạm release gate & rủi ro blast radius / HIPAA nếu để qua cuối tuần.",
            expectedKeywords: ["no-go", "high", "risk", "release gate", "hipaa", "patch"],
            sampleReply:
              "I appreciate the Friday commitment, David, and functional tests are indeed green. However, my recommendation is a No-Go while a High-severity CodeQL/Trivy alert remains open. Leaving an exploitable vulnerability live over the weekend creates a high blast radius and HIPAA compliance exposure that violates our release gate.",
          },
          {
            speaker: "David (PM)",
            role: "Product Manager",
            message:
              "What if only internal clinic admins use that endpoint right now? Isn't the probability of someone exploiting it over the weekend pretty low?",
            hint: "Phân tích sắc bén: trong bảo mật y tế, rủi ro = xác suất × tác động (impact cực lớn); bên cạnh đó lỗi còn dễ bị audit/client phát hiện. Hỏi/đề xuất phương án feature flag hoặc vá nhanh trong chiều nay.",
            expectedKeywords: ["impact", "mitigat", "feature flag", "remediat", "audit"],
            sampleReply:
              "Even with an internal-only attack surface, a single compromised admin session or automated scanner could trigger a reportable breach, so the impact is still severe. Instead of shipping vulnerable code, we have two safer options: either patch the High dependency/code path today — which dev estimated at under two hours — or isolate that endpoint behind a feature flag for Friday.",
          },
          {
            speaker: "David (PM)",
            role: "Product Manager",
            message:
              "Okay, engineering says they can ship the patch in 90 minutes. What exact sign-off gates do we need to flip your decision from No-Go to Go before 5 PM?",
            hint: "Liệt kê rõ 3 điều kiện chốt Go: (1) Trivy & CodeQL scan về 0 High alerts trên CI, (2) Chạy regression + security verification pass trên staging, (3) Cập nhật Jira sign-off report trước 5 PM.",
            expectedKeywords: ["zero", "trivy", "codeql", "re-verif", "regression", "go"],
            sampleReply:
              "That's a great plan. To flip to a Go before 5 PM, I need three clear gates met: first, Trivy and CodeQL pipelines return zero High or Critical alerts on the patched commit; second, I re-verify the security test case and run our smoke regression on staging; third, I'll publish the updated QA sign-off summary on Jira and Slack. Once those pass, you'll have my green light.",
          },
        ],
        rubricFocus: [
          "Dám đưa ra khuyến nghị No-Go với lập luận khách quan, không cảm tính",
          "Đề xuất giải pháp thực tế (patch nhanh 2h hoặc feature flag cô lập)",
          "Chốt tiêu chí Go rõ ràng (0 High alerts trên CI + re-verify + smoke suite)",
        ],
      },
    ],
  },
  {
    id: "ENG-06",
    jiraKey: "KAN-25",
    jiraUrl: `${JIRA_BROWSE}/KAN-25`,
    title: "Họp Sprint Planning, Grooming & Đặt câu hỏi Làm rõ Yêu cầu",
    shortTitle: "Sprint Grooming & Clarification",
    phaseId: "phase-3",
    phaseLabel: "Phase 3 · Senior Influence",
    priority: "Medium",
    defaultJiraStatus: "To Do",
    labels: ["english-it-roadmap", "meetings", "phase-3-senior"],
    recommendedDays: "Ngày 11–12",
    goal: "Chủ động đặt câu hỏi sắc bén trong các buổi Sprint Grooming / Kick-off để phát hiện lỗ hổng nghiệp vụ (Shift-Left QA) trước khi Dev bắt tay vào code, đồng thời xác nhận lại hiểu biết chung tránh làm sai requirement.",
    passCondition: "Đạt ≥ 80/100 điểm, câu hỏi tự nhiên, đúng trọng tâm QA Senior.",
    vocab: [
      {
        id: "v-06-1",
        term: "acceptance criteria (AC)",
        ipa: "/əkˈsep.təns kraɪˈtɪr.i.ə/",
        viMeaning: "Tiêu chí nghiệm thu (điều kiện rõ ràng để story được coi là Done)",
        example: "Could we clarify the acceptance criteria for partial shipments?",
        category: "Agile",
      },
      {
        id: "v-06-2",
        term: "ambiguous",
        ipa: "/æmˈbɪɡ.ju.əs/",
        viMeaning: "Mơ hồ, có thể hiểu theo nhiều cách",
        example: "The current error-handling spec is a bit ambiguous when the LLM times out.",
        category: "Requirements",
      },
      {
        id: "v-06-3",
        term: "in scope / out of scope",
        ipa: "/ɪn skoʊp / aʊt əv skoʊp/",
        viMeaning: "Thuộc phạm vi sprint này / Ngoài phạm vi (để sprint sau)",
        example: "Just to confirm, is multi-language booking in scope for Sprint 14 or out of scope?",
        category: "Planning",
      },
      {
        id: "v-06-4",
        term: "assumption",
        ipa: "/əˈsʌmp.ʃən/",
        viMeaning: "Giả định ngầm (cần kiểm chứng để tránh Dev hiểu 1 đằng QA hiểu 1 nẻo)",
        example: "I want to validate an assumption: can a patient reschedule within 2 hours of their slot?",
        category: "Shift-Left",
      },
      {
        id: "v-06-5",
        term: "corner / edge case",
        ipa: "/ˈkɔːr.nər keɪs/",
        viMeaning: "Tình huống góc/biên (nhiều yếu tố cực đoan xảy ra cùng lúc)",
        example: "What's the expected behavior for the edge case where two patients book the last slot simultaneously?",
        category: "QA",
      },
      {
        id: "v-06-6",
        term: "backward compatibility",
        ipa: "/ˈbæk.wərd kəmˌpæt.əˈbɪl.ə.ti/",
        viMeaning: "Tính tương thích ngược với phiên bản/tích hợp cũ",
        example: "Are there any backward-compatibility constraints with existing HL7 v2.5.1 feeds?",
        category: "Architecture",
      },
      {
        id: "v-06-7",
        term: "fallback behavior",
        ipa: "/ˈfɔːl.bæk bɪˈheɪ.vjər/",
        viMeaning: "Hành vi dự phòng khi AI/API bị lỗi hoặc timeout",
        example: "What's the expected fallback behavior if the AI assistant times out?",
        category: "AI QA",
      },
      {
        id: "v-06-8",
        term: "non-functional requirement (NFR)",
        ipa: "/nɑːn-ˈfʌŋk.ʃən.əl rɪˈkwaɪr.mənt/",
        viMeaning: "Yêu cầu phi chức năng (hiệu năng, SLA, bảo mật, accessibility)",
        example: "Do we have a target SLA or p95 latency NFR for AI booking responses?",
        category: "NFR",
      },
    ],
    templates: [
      {
        id: "t-06-1",
        label: "Xác nhận hiểu đúng chung (On the same page)",
        context: "Mở đầu cực lịch sự để làm rõ quyền hạn RBAC",
        english:
          "Just to make sure we're on the same page, should a Nurse be allowed to view billing totals or only clinical notes?",
        viNote: "Cụm 'Just to make sure we're on the same page' giúp câu hỏi nghe rất cộng tác.",
      },
      {
        id: "t-06-2",
        label: "Hỏi Fallback & Guardrail cho tính năng AI",
        context: "Thể hiện tư duy Senior QA chuyên kiểm thử AI/LLM",
        english:
          "What's the expected fallback behavior if the AI assistant times out or receives an out-of-scope medical question?",
        viNote: "Chú ý 2 tình huống vàng của AI: timeout + out-of-scope/hallucination.",
      },
      {
        id: "t-06-3",
        label: "Hỏi AC cho tình huống biên EDI / Compatibility",
        context: "Làm rõ điều kiện nghiệm thu trước khi ước lượng Story Points",
        english:
          "Could you clarify the acceptance criteria for partial shipments when the 810 invoice exceeds the 856 ASN quantity?",
        viNote: "Dùng 'Could you clarify the acceptance criteria for...' rất gọn và sắc.",
      },
    ],
    vinglishFixes: [
      {
        id: "vf-06-1",
        vinglish: "This requirement is not clear, please explain more.",
        native: "Could you clarify the expected behavior when two users try to book the same time slot simultaneously?",
        why: "Đừng chỉ nói 'not clear'; hãy chỉ đích danh trường hợp mơ hồ để PO chốt ngay.",
      },
      {
        id: "vf-06-2",
        vinglish: "What happen if AI answer wrong medical advice?",
        native: "What guardrails and fallback responses should trigger if a user asks for medical diagnosis outside the booking scope?",
        why: "Dùng 'guardrails', 'fallback responses', 'outside scope' chuẩn Senior QA.",
      },
    ],
    dailyPlan60m: [
      {
        id: "dp-06-1",
        title: "Học 8 thuật ngữ Grooming & Shift-Left QA",
        minutes: 10,
        activity: "Luyện phát âm acceptance criteria, ambiguous, fallback behavior, backward compatibility, NFR.",
        targetTab: "study",
      },
      {
        id: "dp-06-2",
        title: "Shadow 4 câu hỏi 'ăn điểm' trong Sprint Grooming",
        minutes: 15,
        activity: "Đọc to các mẫu câu hỏi về RBAC, AI fallback, partial shipment AC và backward compatibility.",
        targetTab: "study",
      },
      {
        id: "dp-06-3",
        title: "Thực hành bóc tách 5 góc nhìn QA cho User Story",
        minutes: 15,
        activity: "Ghi nhớ checklist 5 trục: Business Logic · Edge Case · Security/Tenant · AI Safety · Performance/SLA.",
        targetTab: "drills",
      },
      {
        id: "dp-06-4",
        title: "Thi Pass Gate ENG-06 (≥ 5 câu hỏi AI Booking + Viết lại 3 câu)",
        minutes: 20,
        activity: "Hoàn thành 2 phần thi đạt ≥ 80/100 để mở khóa kéo Done KAN-25.",
        targetTab: "test",
      },
    ],
    testParts: [
      {
        id: "p-06-1",
        title: "Phần 1: Đặt ≥ 5 câu hỏi sắc bén cho User Story mơ hồ (AI Booking)",
        maxScore: 60,
        type: "writing",
        instructions:
          "Đọc User Story cố tình viết mơ hồ dưới đây và đặt ít nhất 5 câu hỏi tiếng Anh sắc bén bao phủ đủ 5 khía cạnh: (1) Business Logic, (2) Edge Case, (3) Security / Tenant Isolation, (4) AI Safety, (5) Performance / SLA.",
        scenarioContext:
          'User Story: "As a customer of our multi-tenant clinic & salon platform, I want an AI Booking Assistant in the chat widget so I can book, reschedule, or cancel appointments quickly in natural language." (AC hiện tại: "AI replies nicely and saves the booking.")',
        writingPrompts: [
          {
            id: "w-06-questions",
            label: "5+ Câu hỏi Grooming của bạn (bao phủ 5 khía cạnh)",
            prompt:
              "Đặt ít nhất 5 câu hỏi bằng tiếng Anh chuẩn cuộc họp Agile, ghi rõ nhóm [Logic], [Edge Case], [Security], [AI Safety], [SLA].",
            placeholder:
              "1. [Business Logic] Just to confirm, what is the cancellation window policy...\n2. [Edge Case] What happens if two customers book the last slot simultaneously...\n3. [Security] How do we enforce tenant isolation...\n4. [AI Safety] What fallback behavior should trigger if...\n5. [SLA] What is the target latency / timeout fallback...",
            minWords: 65,
            requiredConcepts: [
              "logic",
              "edge",
              "tenant",
              "ai",
              "timeout",
              "fallback",
            ],
            sampleAnswer:
              "1. [Business Logic] Just to make sure we're on the same page, what is the cutoff policy for canceling or rescheduling (e.g., within 2 hours of an appointment), and are cancellation fees in scope?\n2. [Edge Case] How should the system handle race conditions when two users attempt to book the exact same last available slot simultaneously, or across different timezones?\n3. [Security / Tenant Isolation] How do we guarantee tenant isolation so the AI context and tool calls can never query or modify bookings belonging to another clinic/salon tenant?\n4. [AI Safety / Guardrails] What fallback behavior should trigger if a user attempts prompt injection or asks for medical diagnosis outside the booking scope?\n5. [Performance / SLA] What is our target p95 response latency NFR, and if the LLM provider times out after e.g. 5 seconds, should we fall back gracefully to the standard booking form?",
          },
        ],
        rubricFocus: [
          "Đủ tối thiểu 5 câu hỏi bằng tiếng Anh chuẩn xác",
          "Bao phủ đủ 5 góc nhìn Senior QA: Business Logic, Edge Case, Security/Tenant Isolation, AI Safety, Performance/SLA",
          "Ngữ điệu hỏi chuyên nghiệp, thẳng trọng tâm",
        ],
      },
      {
        id: "p-06-2",
        title: "Phần 2: Viết lại 3 câu hỏi dài dòng thành tiếng Anh Agile súc tích",
        maxScore: 40,
        type: "translation",
        instructions:
          "Chuyển 3 câu hỏi tiếng Việt dài dòng sang câu hỏi tiếng Anh ngắn gọn, lịch sự, đúng văn phong Sprint Planning.",
        translations: [
          {
            id: "tr-06-1",
            vi: "Cho mình hỏi lại cho chắc để mọi người hiểu giống nhau nhé: ở sprint này mình có cần làm tính năng xuất file PDF không hay để sprint sau?",
            hint: "Dùng: Just to make sure we're on the same page, is PDF export in scope for this sprint or out of scope?",
            reference:
              "Just to make sure we're on the same page, is PDF export in scope for this sprint or out of scope?",
            keywords: ["same page", "pdf", "in scope", "sprint"],
            vinglishTraps: ["ask again for sure", "need to do or not"],
          },
          {
            id: "tr-06-2",
            vi: "Nếu hệ thống bên ngoài trả lỗi chậm hoặc mất kết nối thì giao diện cần hiển thị thông báo dự phòng như thế nào ạ?",
            hint: "Dùng: What's the expected fallback behavior if the external/downstream service times out?",
            reference:
              "What's the expected fallback behavior if the downstream service times out or is unreachable?",
            keywords: ["expected", "fallback", "timeout", "service"],
            vinglishTraps: ["if outside system slow error what UI show"],
          },
          {
            id: "tr-06-3",
            vi: "Thay đổi cấu trúc API mới này có cần đảm bảo tương thích ngược với các khách hàng đang dùng bản HL7 cũ không?",
            hint: "Dùng: Do we have any backward-compatibility constraints with existing HL7 clients?",
            reference:
              "Are there any backward-compatibility constraints with existing clients using the legacy HL7 version?",
            keywords: ["backward", "compatib", "existing", "hl7"],
            vinglishTraps: ["new API change need match old customer"],
          },
        ],
        rubricFocus: [
          "Súc tích, không dài dòng dịch word-by-word",
          "Dùng đúng thuật ngữ in scope/out of scope, fallback behavior, backward compatibility",
        ],
      },
    ],
  },
  {
    id: "ENG-07",
    jiraKey: "KAN-26",
    jiraUrl: `${JIRA_BROWSE}/KAN-26`,
    title: "Viết Email, Slack/Teams & Báo cáo QA Release Sign-off Chuyên nghiệp",
    shortTitle: "BLUF Email, Slack & Sign-off",
    phaseId: "phase-3",
    phaseLabel: "Phase 3 · Senior Influence",
    priority: "Medium",
    defaultJiraStatus: "To Do",
    labels: ["english-it-roadmap", "phase-3-senior", "writing"],
    recommendedDays: "Ngày 13–14",
    goal: "Giao tiếp bất đồng bộ (Async Writing) ngắn gọn, dễ quét bằng mắt trên Slack/Teams/Email theo cấu trúc Bottom-Line Up Front (BLUF / TL;DR) — giúp Manager đọc 10 giây là nắm được trạng thái và hành động cần làm.",
    passCondition: "Đạt ≥ 80/100 điểm về độ súc tích, đúng ngữ pháp và cấu trúc dễ đọc.",
    vocab: [
      {
        id: "v-07-1",
        term: "BLUF / TL;DR",
        ipa: "Bottom-Line Up Front",
        viMeaning: "Đưa kết luận quan trọng nhất lên dòng đầu tiên (Pass/Go hay Blocked)",
        example: "TL;DR: Green light for v2.4 production release — all quality & security gates passed.",
        category: "Async Structure",
      },
      {
        id: "v-07-2",
        term: "Heads-up:",
        ipa: "/hedz ʌp/",
        viMeaning: "Báo trước thông tin quan trọng để team chủ động chuẩn bị",
        example: "Heads-up: Staging will be reseeded at 2 PM, so expect a 5-minute pause.",
        category: "Slack",
      },
      {
        id: "v-07-3",
        term: "Action required:",
        ipa: "/ˈæk.ʃən rɪˈkwaɪrd/",
        viMeaning: "Cần hành động từ người nhận (luôn kèm Owner & ETA)",
        example: "Action required: @DevOps — please rotate the staging webhook key by 3 PM.",
        category: "Slack",
      },
      {
        id: "v-07-4",
        term: "For visibility (FYI):",
        ipa: "/fɔːr ˌvɪz.əˈbɪl.ə.ti/",
        viMeaning: "Gửi để mọi người nắm thông tin (không cần hành động ngay)",
        example: "For visibility: we logged one non-blocking UI alignment issue (KAN-99) for next sprint.",
        category: "Async",
      },
      {
        id: "v-07-5",
        term: "Pending sign-off / Green light for production",
        ipa: "/ˈpen.dɪŋ saɪn-ɔːf/",
        viMeaning: "Đang chờ chốt nghiệm thu / Bật đèn xanh cho lên Production",
        example: "QA gives the green light for production deployment tonight.",
        category: "Release",
      },
      {
        id: "v-07-6",
        term: "ETA · Root cause summary · Mitigated",
        ipa: "/ˌiː.tiːˈeɪ · ˈmɪt.ə.ɡeɪ.tɪd/",
        viMeaning: "Thời gian dự kiến xong · Tóm tắt nguyên nhân gốc · Đã giảm thiểu rủi ro",
        example: "ETA for final retest is 4 PM; the staging flakiness has been mitigated.",
        category: "Reporting",
      },
    ],
    templates: [
      {
        id: "t-07-1",
        label: "Cấu trúc vàng Email QA Release Sign-off (BLUF)",
        context: "Giúp PM/CTO quét 10 giây nắm toàn bộ trạng thái",
        english:
          "Subject: [QA Sign-off] Release v2.4 — GREEN LIGHT FOR PRODUCTION\n\nTL;DR: QA approves v2.4 for production release. All automated, API, and security gates passed with zero blockers.\n\nHighlights:\n• Playwright E2E: 42/42 passed\n• Postman Contract Suite: 31/31 passed\n• DevSecOps (CodeQL & Trivy): 0 High/Critical alerts\n\nKnown Non-Blocking Issue:\n• Minor tooltip alignment on mobile (KAN-99) — tracked for Sprint 15.\n\nNext Steps: Ready for @DevOps deployment at 6 PM.",
        viNote: "Cực gọn (~85 từ), dùng bullet points, nêu rõ số liệu & người thực hiện bước tiếp theo.",
      },
      {
        id: "t-07-2",
        label: "Nhờ hỗ trợ lịch sự trên Slack (No Vinglish!)",
        context: "Thay thế hoàn toàn câu 'Please check help me'",
        english:
          "Hi @Alex — quick heads-up: staging is returning 503 on `/api/claims`. Could you please take a look when you get a chance? Thanks!",
        viNote: "Luôn gộp lời chào + ngữ cảnh trong 1 tin nhắn (tránh nhắn mỗi chữ 'Hi' rồi đợi!).",
      },
    ],
    vinglishFixes: [
      {
        id: "vf-07-1",
        vinglish: "Hi bro, please check help me this bug, very urgent!!",
        native: "Hi @Alex, could you please take a look at KAN-21 when you get a moment? It's currently blocking our release regression.",
        why: "'check help me' là Vinglish kinh điển; giải thích tác động ('blocking regression') thay vì 'very urgent!!'.",
      },
      {
        id: "vf-07-2",
        vinglish: "I hope this email finds you well. I am writing to inform you that I finished testing...",
        native: "TL;DR: QA sign-off approved for Release v2.4 — all 42 E2E and 31 API checks passed.",
        why: "Bỏ mở đầu rườm rà thế kỷ trước; đưa kết luận lên dòng đầu theo chuẩn BLUF.",
      },
      {
        id: "vf-07-3",
        vinglish: "I already sent report, please confirm me.",
        native: "I've shared the QA report above — please let me know if you need any further details to proceed with sign-off.",
        why: "Không dùng 'confirm me'; dùng 'please confirm receipt' hoặc 'let me know if...'.",
      },
    ],
    dailyPlan60m: [
      {
        id: "dp-07-1",
        title: "Học cấu trúc BLUF & 6 cụm từ Async chuyên dụng",
        minutes: 10,
        activity: "Ghi nhớ công thức 4 tầng: TL;DR -> Highlights -> Known Issues -> Next Steps (Owner + ETA).",
        targetTab: "study",
      },
      {
        id: "dp-07-2",
        title: "Diệt sạch 5 lỗi Vinglish hay gặp trên Slack/Email",
        minutes: 15,
        activity: "Đọc so sánh Vinglish vs Native và tập gõ nhanh lại bằng tiếng Anh tự nhiên.",
        targetTab: "drills",
      },
      {
        id: "dp-07-3",
        title: "Luyện viết Email Sign-off dưới 120 từ",
        minutes: 15,
        activity: "Tập tóm gọn 1 báo cáo release dài thành email quét mắt trong 10 giây.",
        targetTab: "study",
      },
      {
        id: "dp-07-4",
        title: "Thi Pass Gate ENG-07 (Email ≤ 150 từ + Sửa 4 câu Slack)",
        minutes: 20,
        activity: "Chú ý bộ đếm từ tự động ≤ 150 từ ở Phần 1 và sửa chuẩn 4 tin nhắn Vinglish ở Phần 2 để đạt ≥ 80/100.",
        targetTab: "test",
      },
    ],
    testParts: [
      {
        id: "p-07-1",
        title: "Phần 1: Viết Email QA Release Sign-off (≤ 150 từ, chuẩn BLUF)",
        maxScore: 50,
        type: "writing",
        instructions:
          "Viết 1 email QA Release Sign-off KHÔNG QUÁ 150 TỪ theo chuẩn BLUF / TL;DR báo cáo đủ 4 dữ kiện sau: 42 Playwright tests Pass, 31 Postman requests Pass, 0 CodeQL/Trivy High alerts, và 1 lỗi UI nhỏ không chặn release.",
        writingPrompts: [
          {
            id: "w-07-email",
            label: "Email QA Release Sign-off (Giới hạn ≤ 150 từ!)",
            prompt:
              "Có Subject, dòng TL;DR/Status (Green light/Approved), Bullet Highlights (42 Playwright, 31 Postman, 0 CodeQL/Trivy High), Known non-blocking UI issue, và Next Steps.",
            placeholder:
              "Subject: [QA Sign-off] Release Ready — Green Light for Production\n\nTL;DR: ...\n\nKey Highlights:\n- 42/42 Playwright...\n- 31/31 Postman...\n- 0 High/Critical CodeQL/Trivy...\n\nKnown Issue:\n- ...\n\nNext Steps:\n...",
            minWords: 45,
            maxWords: 150,
            requiredConcepts: [
              "tl;dr",
              "42",
              "playwright",
              "31",
              "postman",
              "0",
              "codeql",
              "trivy",
              "ui",
            ],
            sampleAnswer:
              "Subject: [QA Sign-off] Release Candidate Approved — Green Light for Production\n\nTL;DR: QA gives the green light for production deployment. All functional, API, and security gates passed with zero release blockers.\n\nKey Highlights:\n• Playwright E2E Suite: 42/42 passed (100%)\n• Postman API Contract Tests: 31/31 passed\n• Security Gates (CodeQL & Trivy): 0 High/Critical alerts\n\nKnown Non-Blocking Issue:\n• Minor alignment glitch on a mobile footer badge — low user impact, logged for next sprint.\n\nNext Steps:\n• @DevOps: Ready to trigger the production pipeline at your scheduled window. Please reach out if any smoke checks are needed post-deploy.",
          },
        ],
        rubricFocus: [
          "Tuân thủ nghiêm ngặt giới hạn ≤ 150 từ (vượt quá bị trừ điểm súc tích!)",
          "Đủ cấu trúc BLUF: TL;DR ở đầu + Bullets dễ quét + Next Steps",
          "Đủ 4 dữ kiện: 42 Playwright, 31 Postman, 0 CodeQL/Trivy High, 1 minor non-blocking UI issue",
        ],
      },
      {
        id: "p-07-2",
        title: "Phần 2: Sửa 4 tin nhắn Slack kiểu Vinglish sang Native Tech English",
        maxScore: 50,
        type: "translation",
        instructions:
          "Viết lại 4 câu Slack Vinglish dưới đây thành tiếng Anh chuyên nghiệp, tự nhiên, lịch sự chuẩn môi trường tech toàn cầu.",
        translations: [
          {
            id: "tr-07-1",
            vi: 'Vinglish: "Hi dev, please check help me bug login on staging, I cannot test now."',
            hint: "Đổi 'check help me' -> 'take a look at', nêu tác động 'blocking testing'.",
            reference:
              "Hi @Dev, could you please take a look at the staging login issue when you get a chance? It's currently blocking our E2E testing.",
            keywords: ["take a look", "staging", "login", "block"],
            vinglishTraps: ["check help me", "cannot test now"],
          },
          {
            id: "tr-07-2",
            vi: 'Vinglish: "Hello everyone, I want to notice you that I will run load test at 3pm so maybe server slow."',
            hint: "Dùng: Heads-up: / FYI: ... running a load test at 3 PM, so you may notice brief latency on staging.",
            reference:
              "Heads-up everyone: I'll be running a load test on staging at 3 PM, so you may notice brief latency during that window.",
            keywords: ["heads-up", "load test", "3 pm", "latency"],
            vinglishTraps: ["want to notice you", "maybe server slow"],
          },
          {
            id: "tr-07-3",
            vi: 'Vinglish: "I already retest the fix and it ok now, I close the ticket nhé."',
            hint: "Dùng: Verified the fix on staging — everything looks good, closing the ticket / moving to Done.",
            reference:
              "I've verified the fix on staging and everything looks good — moving the ticket to Done.",
            keywords: ["verified", "fix", "staging", "done"],
            vinglishTraps: ["already retest", "it ok now"],
          },
          {
            id: "tr-07-4",
            vi: 'Vinglish: "Sorry late reply, yesterday I busy with regression. I will send you test plan in today afternoon."',
            hint: "Dùng: Thanks for your patience / Sorry for the delayed response... I'll share the test plan this afternoon.",
            reference:
              "Thanks for your patience — I was tied up with regression yesterday. I'll share the test plan by this afternoon.",
            keywords: ["regression", "share", "test plan", "this afternoon"],
            vinglishTraps: ["in today afternoon", "yesterday i busy"],
          },
        ],
        rubricFocus: [
          "Loại bỏ 100% lỗi Vinglish (check help me, notice you, already retest, in today afternoon)",
          "Đúng giọng Slack quốc tế: ngắn gọn, rõ context, tôn trọng thời gian đồng nghiệp",
        ],
      },
    ],
  },
  {
    id: "ENG-08",
    jiraKey: "KAN-27",
    jiraUrl: `${JIRA_BROWSE}/KAN-27`,
    title: "Mock Interview Tiếng Anh Toàn diện (Senior Healthcare QA & Upwork Call)",
    shortTitle: "Capstone Mock Interview",
    phaseId: "phase-4",
    phaseLabel: "Phase 4 · Capstone Interview",
    priority: "High",
    defaultJiraStatus: "To Do",
    labels: ["capstone", "english-it-roadmap", "phase-4-interview"],
    recommendedDays: "Ngày 15–16",
    goal: "Tự tin vượt qua buổi phỏng vấn tiếng Anh 30 phút cho vị trí Senior QA / Automation Engineer hoặc cuộc gọi chốt hợp đồng khách hàng Upwork, biết kể chuyện theo khung STAR (Situation - Task - Action - Result) và dẫn dắt người phỏng vấn xem dự án GitHub playwright-demo của chính mình.",
    passCondition:
      "Đạt ≥ 80/100 điểm trên 4 tiêu chí: Clarity (25đ) + Technical Depth (25đ) + STAR Structure (25đ) + Natural Workplace English (25đ).",
    vocab: [
      {
        id: "v-08-1",
        term: "90-Second Elevator Pitch",
        ipa: "Past → Present → Value",
        viMeaning: "Bài giới thiệu bản thân 90 giây: 5 năm Healthcare QA -> Automation/AI/DevSecOps -> Kết quả định lượng",
        example: "Over the past five years in Healthcare QA, I've evolved from EDI/HL7 manual validation to architecting Playwright + DevSecOps quality gates.",
        category: "Interview",
      },
      {
        id: "v-08-2",
        term: "STAR Framework",
        ipa: "Situation · Task · Action · Result",
        viMeaning: "Khung kể chuyện thành tích có bối cảnh, nhiệm vụ, hành động cụ thể và kết quả đo lường được",
        example: "As a result, we cut production EDI rejections by 80% and brought open High security alerts down to zero.",
        category: "Behavioral",
      },
      {
        id: "v-08-3",
        term: "Agentic AI Guardrails (80/20 Split)",
        ipa: "/eɪˈdʒen.tɪk ˈɡɑːrd.reɪlz/",
        viMeaning: "Kiến trúc kết hợp 80% test xác định ổn định + 20% AI hỗ trợ có rào chắn kiểm soát",
        example: "We follow an 80/20 deterministic-to-AI split with YAML DOM baselines and guarded healers so AI never masks real regressions.",
        category: "AI QA",
      },
      {
        id: "v-08-4",
        term: "non-deterministic behavior",
        ipa: "/nɑːn-dɪˌtɜːr.mɪˈnɪs.tɪk/",
        viMeaning: "Hành vi không cố định 100% đầu ra (đặc trưng của AI/LLM)",
        example: "To test non-deterministic AI features, I combine semantic assertions, guardrail boundary tests, and rubric-based evals.",
        category: "AI QA",
      },
      {
        id: "v-08-5",
        term: "quantifiable business impact",
        ipa: "/ˈkwɑːn.tə.faɪ.ə.bəl ˈɪm.pækt/",
        viMeaning: "Tác động kinh doanh đo đếm được bằng con số (giảm 80% lỗi, 0 High vulns)",
        example: "Every QA initiative I lead ties back to quantifiable business impact — faster releases with fewer escaped defects.",
        category: "Senior Mindset",
      },
      {
        id: "v-08-6",
        term: "bridge to experience",
        ipa: "Handling unknown tools",
        viMeaning: "Kỹ thuật trả lời khi gặp công cụ chưa dùng: thừa nhận thẳng + liên hệ kinh nghiệm tương đương",
        example: "While I haven't used that exact tool in production, here's how I'd approach it based on my experience with Playwright and CodeQL...",
        category: "Interview Strategy",
      },
    ],
    templates: [
      {
        id: "t-08-1",
        label: "90s Pitch — Tell me about yourself",
        context: "Đủ 3 nhịp: 5 năm Healthcare QA -> Tech Stack hiện đại -> Giá trị định lượng",
        english:
          "Hi, I'm Bao — a Senior QA & Automation Engineer with five years of domain depth in US Healthcare systems, covering HL7 v2.5.1, X12 EDI (837P/835 and 850–810 3-way matching), and multi-tenant APIs. Recently, I've focused on building shift-left quality ecosystems using Playwright TypeScript with POM and Custom Fixtures, Git-native Postman v3 contract testing, Agentic AI guardrails, and DevSecOps gates with Trivy and CodeQL. In my latest work, this approach reduced EDI billing defects by roughly 80% and drove High-severity SAST/SCA vulnerabilities down to zero before production.",
        viNote: "Nói trong ~50–70 giây, nhấn mạnh các con số (5 years, 80% reduction, 0 High vulnerabilities).",
      },
      {
        id: "t-08-2",
        label: "STAR Story — Bắt lỗi EDI NM109 / Security CodeQL",
        context: "Tập trung 60% thời lượng vào phần Action (chính bạn làm gì) & Result (con số)",
        english:
          "Situation: Before a major healthcare billing release, our staging EDI 837P claims looked green at HTTP 200. Task: I needed to validate X12 payload integrity and multi-tenant security compliance before sign-off. Action: I built automated Postman & Playwright API parsers that validated segment lengths and cross-tenant IDOR boundaries, and wired CodeQL SAST into CI. We caught silent NM109 Subscriber ID truncation and two High prototype-pollution alerts. Result: We remediated both prior to release, preventing rejected payer claims and keeping production at zero High security findings.",
        viNote: "Luôn nói rõ chữ 'I built / I wired / We caught' — Hiring Manager muốn biết đóng góp riêng của bạn.",
      },
      {
        id: "t-08-3",
        label: "Xử lý khi gặp câu hỏi khó / công cụ chưa dùng",
        context: "Tuyệt đối không bịa; giữ bình tĩnh & cho thấy khả năng học nhanh",
        english:
          "That's a great question. While I haven't used that exact tool in production, here's how I'd approach it based on my experience with Playwright, Postman CI, and DevSecOps gates...",
        viNote: "Thái độ trung thực + tư duy hệ thống luôn ghi điểm cao hơn việc cố đoán bừa.",
      },
    ],
    vinglishFixes: [
      {
        id: "vf-08-1",
        vinglish: "My name is Bao, I have 5 years experience test software. I can use Playwright and Postman.",
        native: "I'm a Senior Healthcare QA & Automation Engineer with 5 years of experience specializing in HL7/EDI validation, Playwright TypeScript frameworks, and shift-left DevSecOps.",
        why: "Định vị ngay ở tầm Senior + domain thế mạnh (Healthcare EDI/HL7 + Automation + Security) thay vì liệt kê chung chung.",
      },
      {
        id: "vf-08-2",
        vinglish: "No, I don't have any questions for you.",
        native: "I'd love to ask two questions: first, what's the biggest quality or release bottleneck your engineering team wants to solve in the next 6 months?",
        why: "Không đặt câu hỏi ngược là điểm trừ lớn ở vòng Senior/Upwork — luôn chuẩn bị sẵn 2 câu hỏi sắc bén!",
      },
    ],
    dailyPlan60m: [
      {
        id: "dp-08-1",
        title: "Luyện 90s Elevator Pitch trước gương / Mic",
        minutes: 10,
        activity: "Bấm giờ 90s, nói trôi chảy không ậm ừ phần giới thiệu bản thân + Healthcare QA + Automation.",
        targetTab: "study",
      },
      {
        id: "dp-08-2",
        title: "Chốt 2 câu chuyện STAR đắt giá nhất",
        minutes: 15,
        activity: "Ôn kỹ STAR #1 (EDI NM109 & 3-Way Match 850-855-856-810) và STAR #2 (CodeQL Prototype Pollution & IDOR).",
        targetTab: "study",
      },
      {
        id: "dp-08-3",
        title: "Ôn walkthrough repo `playwright-demo` & câu hỏi ngược",
        minutes: 15,
        activity: "Tập giải thích POM + Custom Fixtures + Agentic 80/20 + chọn 2 câu hỏi ngược cho Hiring Manager/Client.",
        targetTab: "drills",
      },
      {
        id: "dp-08-4",
        title: "Thi Tốt nghiệp Capstone Mock Interview (5 câu · ≥ 80/100)",
        minutes: 20,
        activity: "Hoàn thành 5 câu phỏng vấn tiếng Anh để chinh phục chứng nhận Capstone & kéo Done KAN-27!",
        targetTab: "test",
      },
    ],
    capstoneCriteria: [
      {
        id: "clarity",
        label: "Clarity & Structure",
        maxScore: 25,
        description: "Mạch lạc, đúng trọng tâm, kiểm soát thời lượng (90s Pitch gọn gàng)",
      },
      {
        id: "tech_depth",
        label: "Technical Depth",
        maxScore: 25,
        description: "Chiều sâu Healthcare (EDI/HL7), Playwright POM/Fixtures, Security & AI QA",
      },
      {
        id: "star",
        label: "STAR & Impact",
        maxScore: 25,
        description: "Kể chuyện đúng khung Situation–Task–Action–Result kèm số liệu đo lường",
      },
      {
        id: "workplace_eng",
        label: "Natural Workplace English",
        maxScore: 25,
        description: "Tiếng Anh tự nhiên chuẩn Senior quốc tế, không dịch thô Vinglish",
      },
    ],
    testParts: [
      {
        id: "p-08-interview",
        title: "Bài Test Tốt Nghiệp: Mock Interview 5 Câu (Senior Healthcare QA / Upwork)",
        maxScore: 100,
        type: "interview",
        instructions:
          "Trả lời đủ 5 câu hỏi phỏng vấn bằng tiếng Anh (khuyến khích bấm nút Mic nói trực tiếp rồi chỉnh nhẹ nếu cần!). Chấm trên 4 tiêu chí Jira: Clarity (25đ) + Technical Depth (25đ) + STAR Structure (25đ) + Natural Workplace English (25đ).",
        writingPrompts: [
          {
            id: "int-1",
            label: "Q1 · 90s Pitch: Introduce yourself & your Healthcare QA background",
            prompt:
              "\"Tell me about yourself and how your Healthcare QA background connects to modern automation & security.\"",
            placeholder:
              "I'm Bao, a Senior QA Engineer with 5 years in Healthcare QA (EDI/HL7, Order-to-Inventory)... Recently I built...",
            minWords: 45,
            timerSeconds: 90,
            requiredConcepts: ["healthcare", "edi", "playwright", "postman", "security"],
            sampleAnswer:
              "I'm Bao, a Senior QA & Automation Engineer with five years of experience in Healthcare QA covering HL7 v2.5.1, X12 EDI (837P/835 and 850-856-810 3-way matching), and API systems. I've expanded that domain foundation into full-stack shift-left automation using Playwright TypeScript POM, Git-native Postman v3 contract testing, Agentic AI guardrails, and DevSecOps scanning with Trivy and CodeQL — cutting escaped EDI defects by ~80% and maintaining zero High security vulnerabilities.",
          },
          {
            id: "int-2",
            label: "Q2 · Walkthrough GitHub `playwright-demo` & Agentic AI Guardrails",
            prompt:
              "\"Walk me through your GitHub `playwright-demo` architecture and how your Agentic AI guardrails work.\"",
            placeholder:
              "My playwright-demo repo is structured around POM + Custom Fixtures (test.extend), storageState auth, Postman contract tests, and an 80/20 Agentic AI split...",
            minWords: 40,
            requiredConcepts: ["pom", "fixture", "storagestate", "80/20", "guardrail"],
            sampleAnswer:
              "My `playwright-demo` framework separates locators into Page Objects and injects authenticated sessions via `storageState` and `test.extend` custom fixtures for fast, isolated parallel runs. Alongside API contract checks with Postman v3 and CI/CD quality gates, I apply an 80/20 Agentic AI split: 80% deterministic assertions anchored to a YAML DOM baseline, and 20% guarded AI healing that proposes fixes under review without silently hiding genuine product regressions.",
          },
          {
            id: "int-3",
            label: "Q3 · STAR Story: Critical EDI / Security bug you prevented",
            prompt:
              "\"Tell me about a time you caught a high-impact EDI or Security vulnerability before it reached production.\"",
            placeholder:
              "Situation: ... Task: ... Action: ... Result: ...",
            minWords: 50,
            requiredConcepts: ["situation", "action", "result", "nm109", "idor"],
            sampleAnswer:
              "Situation: Ahead of a healthcare release, manual checks looked green, yet subtle billing and multi-tenant risks remained. Task: I was responsible for establishing automated release gates before production sign-off. Action: I wrote automated X12 EDI 837P/810 assertions plus cross-tenant IDOR API tests and integrated CodeQL SAST in GitHub Actions. This uncovered silent NM109 Subscriber ID truncation and two High prototype-pollution alerts. Result: Engineering remediated both using strict width validation, Map, and a static allowlist before launch — preventing automated clearinghouse rejections and keeping open High alerts at zero.",
          },
          {
            id: "int-4",
            label: "Q4 · Flaky Playwright tests & Non-deterministic AI features",
            prompt:
              "\"How do you eliminate flaky Playwright tests on CI, and how do you test non-deterministic AI features?\"",
            placeholder:
              "For flakiness, I replace hard waits with web-first assertions, isolate test state, pin runner versions, and inspect Trace Viewer... For AI features...",
            minWords: 40,
            requiredConcepts: ["flaky", "assertion", "trace", "fallback", "ai"],
            sampleAnswer:
              "To eliminate Playwright flakiness, I eliminate hard waits in favor of web-first assertions, enforce isolated test data per worker via API fixtures, pin CI runner versions (like ubuntu-24.04), and diagnose failures via Trace Viewer artifacts. For non-deterministic AI features, instead of brittle exact-string matching, I test deterministic boundaries: schema/tool-call contracts, prompt-injection & tenant-isolation guardrails, timeout fallback behavior, and rubric-based semantic evaluation.",
          },
          {
            id: "int-5",
            label: "Q5 · Ask 2 smart Senior-level questions back to the Hiring Manager",
            prompt:
              "\"We have a few minutes left — what questions do you have for me about the team, quality culture, or project?\"",
            placeholder:
              "1. What is the biggest release or quality bottleneck your team wants to solve in the next 6 months?\n2. How does QA collaborate with Engineering and Security during Sprint Grooming...",
            minWords: 28,
            requiredConcepts: ["?", "team", "release", "quality"],
            sampleAnswer:
              "Thanks — I have two questions. First, what is the biggest quality or release-velocity bottleneck your team wants this Senior QA role to solve in the first 90 days? Second, how integrated are QA and DevSecOps gates into your current CI/CD and sprint grooming workflow?",
          },
        ],
        rubricFocus: [
          "Clarity (25đ): Rõ ràng, có cấu trúc, tự tin không lan man",
          "Technical Depth (25đ): Độ sâu thực chiến Healthcare EDI/HL7 + Playwright + AI + DevSecOps",
          "STAR Structure (25đ): Kể câu chuyện Q3 đúng STAR có số liệu kết quả",
          "Natural Workplace English (25đ): Tiếng Anh chuyên nghiệp, không Vinglish, 2 câu hỏi ngược sắc bén",
        ],
      },
    ],
  },
];
