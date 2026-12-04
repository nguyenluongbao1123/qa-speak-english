import { NextRequest, NextResponse } from "next/server";
import { isPinRequired, isRequestAuthorized } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const pinRequired = isPinRequired();
  const unlocked = isRequestAuthorized(req);

  // Never expose server config status if PIN gate is locked
  if (pinRequired && !unlocked) {
    return NextResponse.json(
      {
        pinRequired: true,
        unlocked: false,
        hasServerGemini: false,
        hasServerJira: false,
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  }

  const hasServerGemini = Boolean((process.env.GEMINI_API_KEY || "").trim());
  const hasServerJira = Boolean(
    (process.env.JIRA_EMAIL || "").trim() &&
      (process.env.JIRA_API_TOKEN || "").trim()
  );

  return NextResponse.json(
    {
      pinRequired,
      unlocked: true,
      hasServerGemini,
      hasServerJira,
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}
