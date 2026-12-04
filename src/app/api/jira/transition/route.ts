import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { isRequestAuthorized } from "@/lib/auth";

export const maxDuration = 30;

const TransitionRequestSchema = z.object({
  baseUrl: z.string().optional(),
  email: z.string().optional(),
  apiToken: z.string().optional(),
  issueKey: z.string().regex(/^[A-Z]+-\d+$/),
  targetStatus: z.enum(["To Do", "In Progress", "Done"]).default("Done"),
  score: z.number().min(0).max(100).optional(),
  moduleId: z.string().optional(),
  graderMode: z.string().optional(),
  summaryFeedback: z.string().optional(),
});

export async function POST(req: NextRequest) {
  try {
    if (!isRequestAuthorized(req)) {
      return NextResponse.json(
        { error: "Phiên đã khóa. Vui lòng nhập mã PIN để cập nhật Jira." },
        { status: 401 }
      );
    }

    const body = await req.json();
    const parsed = TransitionRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Dữ liệu chuyển trạng thái Jira không hợp lệ." }, { status: 400 });
    }

    const { issueKey, targetStatus, score, moduleId, graderMode, summaryFeedback } = parsed.data;
    const baseUrl = (
      parsed.data.baseUrl?.trim() ||
      process.env.JIRA_BASE_URL?.trim() ||
      "https://luongbaonguyen12.atlassian.net"
    ).replace(/\/+$/, "");
    const email = (parsed.data.email?.trim() || process.env.JIRA_EMAIL?.trim() || "");
    const apiToken = (parsed.data.apiToken?.trim() || process.env.JIRA_API_TOKEN?.trim() || "");

    if (!email || !apiToken) {
      return NextResponse.json(
        { error: "Chưa cấu hình Jira Email & API Token trong tab Cài đặt." },
        { status: 400 }
      );
    }

    const auth = Buffer.from(`${email}:${apiToken}`).toString("base64");
    const headers = {
      Authorization: `Basic ${auth}`,
      Accept: "application/json",
      "Content-Type": "application/json",
    };

    // 1. Fetch available transitions for this issue
    const trRes = await fetch(
      `${baseUrl}/rest/api/3/issue/${encodeURIComponent(issueKey)}/transitions`,
      { headers }
    );
    if (!trRes.ok) {
      return NextResponse.json(
        { error: `Không đọc được transitions của ${issueKey} (HTTP ${trRes.status}).` },
        { status: 502 }
      );
    }

    const trJson = (await trRes.json()) as {
      transitions?: { id: string; name: string; to?: { name?: string; statusCategory?: { key?: string } } }[];
    };

    const transitions = trJson.transitions || [];
    const targetLower = targetStatus.toLowerCase();
    const chosen =
      transitions.find(
        (t) =>
          t.name.toLowerCase() === targetLower ||
          t.to?.name?.toLowerCase() === targetLower
      ) ||
      (targetStatus === "Done"
        ? transitions.find((t) => t.to?.statusCategory?.key === "done")
        : targetStatus === "In Progress"
          ? transitions.find((t) => t.to?.statusCategory?.key === "indeterminate")
          : transitions.find((t) => t.to?.statusCategory?.key === "new"));

    if (!chosen) {
      return NextResponse.json(
        { error: `Không tìm thấy trạng thái "${targetStatus}" trên workflow của ${issueKey}.` },
        { status: 400 }
      );
    }

    // 2. Execute transition
    const moveRes = await fetch(
      `${baseUrl}/rest/api/3/issue/${encodeURIComponent(issueKey)}/transitions`,
      {
        method: "POST",
        headers,
        body: JSON.stringify({ transition: { id: chosen.id } }),
      }
    );

    if (!moveRes.ok) {
      return NextResponse.json(
        { error: `Chuyển trạng thái ${issueKey} thất bại (HTTP ${moveRes.status}).` },
        { status: 502 }
      );
    }

    // 3. Optionally log Pass Gate score comment in Atlassian Document Format (ADF)
    let commented = false;
    if (typeof score === "number") {
      const commentBody = {
        body: {
          type: "doc",
          version: 1,
          content: [
            {
              type: "paragraph",
              content: [
                {
                  type: "text",
                  text: `QA Speak Pass Gate Passed — ${moduleId || issueKey}: `,
                  marks: [{ type: "strong" }],
                },
                {
                  type: "text",
                  text: `${score}/100 (${graderMode === "ai-gemini" ? "AI Gemini Examiner" : "Offline Rubric Engine"})`,
                },
              ],
            },
            ...(summaryFeedback
              ? [
                  {
                    type: "paragraph",
                    content: [{ type: "text", text: summaryFeedback }],
                  },
                ]
              : []),
          ],
        },
      };

      const cRes = await fetch(
        `${baseUrl}/rest/api/3/issue/${encodeURIComponent(issueKey)}/comment`,
        {
          method: "POST",
          headers,
          body: JSON.stringify(commentBody),
        }
      );
      commented = cRes.ok;
    }

    return NextResponse.json({
      ok: true,
      issueKey,
      newStatus: targetStatus,
      commented,
    });
  } catch {
    return NextResponse.json(
      { error: "Lỗi kết nối khi cập nhật Jira." },
      { status: 500 }
    );
  }
}
