import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { isRequestAuthorized } from "@/lib/auth";
import { JiraStatus } from "@/types/curriculum";

export const maxDuration = 30;

const StatusRequestSchema = z.object({
  baseUrl: z.string().optional(),
  email: z.string().optional(),
  apiToken: z.string().optional(),
  keys: z.array(z.string()).optional(),
});

function normalizeStatus(name: string): JiraStatus {
  const lower = name.toLowerCase();
  if (lower.includes("done") || lower.includes("closed") || lower.includes("complete")) {
    return "Done";
  }
  if (lower.includes("progress") || lower.includes("review")) {
    return "In Progress";
  }
  return "To Do";
}

export async function POST(req: NextRequest) {
  try {
    if (!isRequestAuthorized(req)) {
      return NextResponse.json(
        { error: "Phiên đã khóa. Vui lòng nhập mã PIN để đồng bộ Jira." },
        { status: 401 }
      );
    }

    const body = await req.json();
    const parsed = StatusRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Thông tin cấu hình Jira không hợp lệ." }, { status: 400 });
    }

    const baseUrl = (
      parsed.data.baseUrl?.trim() ||
      process.env.JIRA_BASE_URL?.trim() ||
      "https://luongbaonguyen12.atlassian.net"
    ).replace(/\/+$/, "");
    const email = (parsed.data.email?.trim() || process.env.JIRA_EMAIL?.trim() || "");
    const apiToken = (parsed.data.apiToken?.trim() || process.env.JIRA_API_TOKEN?.trim() || "");
    const keys = parsed.data.keys || [
      "KAN-20",
      "KAN-21",
      "KAN-22",
      "KAN-23",
      "KAN-24",
      "KAN-25",
      "KAN-26",
      "KAN-27",
    ];

    if (!email || !apiToken) {
      return NextResponse.json(
        { error: "Vui lòng nhập Jira Email và Atlassian API Token trong Cài đặt." },
        { status: 400 }
      );
    }

    const auth = Buffer.from(`${email}:${apiToken}`).toString("base64");
    const jql = `key in (${keys.join(",")}) ORDER BY key ASC`;

    const res = await fetch(`${baseUrl}/rest/api/3/search/jql`, {
      method: "POST",
      headers: {
        Authorization: `Basic ${auth}`,
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        jql,
        fields: ["status", "summary"],
        maxResults: 20,
      }),
    });

    if (!res.ok) {
      const txt = await res.text();
      return NextResponse.json(
        {
          error: `Jira trả lỗi HTTP ${res.status}. Kiểm tra lại Email & API Token (${txt.slice(0, 120)}).`,
        },
        { status: res.status === 401 || res.status === 403 ? 401 : 502 }
      );
    }

    const json = (await res.json()) as {
      issues?: { key: string; fields?: { status?: { name?: string } } }[];
    };

    const statuses: Record<string, JiraStatus> = {};
    for (const issue of json.issues || []) {
      statuses[issue.key] = normalizeStatus(issue.fields?.status?.name || "To Do");
    }

    return NextResponse.json({ ok: true, statuses });
  } catch {
    return NextResponse.json(
      { error: "Không thể kết nối Jira Cloud. Vui lòng kiểm tra kết nối mạng." },
      { status: 500 }
    );
  }
}
