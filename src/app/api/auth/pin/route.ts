import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  computeSessionToken,
  isPinRequired,
  isSecureCookieContext,
  SESSION_COOKIE_NAME,
  verifyPinInput,
} from "@/lib/auth";

const PinSchema = z.object({
  pin: z.string().min(1).max(64),
});

export async function POST(req: NextRequest) {
  try {
    if (!isPinRequired()) {
      return NextResponse.json({ ok: true, unlocked: true });
    }

    const body = await req.json();
    const parsed = PinSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: "Vui lòng nhập mã PIN." },
        { status: 400 }
      );
    }

    const valid = verifyPinInput(parsed.data.pin);
    if (!valid) {
      // Constant small delay slows brute-force probing
      await new Promise((r) => setTimeout(r, 450));
      return NextResponse.json(
        { ok: false, error: "Mã PIN không đúng. Vui lòng thử lại." },
        { status: 401 }
      );
    }

    const configuredPin = (process.env.APP_ACCESS_PIN || "").trim();
    const token = computeSessionToken(configuredPin);

    const res = NextResponse.json({ ok: true, unlocked: true });
    res.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      secure: isSecureCookieContext(req),
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 30, // 30 days
    });
    return res;
  } catch {
    return NextResponse.json(
      { ok: false, error: "Lỗi xác thực mã PIN." },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  const res = NextResponse.json({ ok: true, unlocked: false });
  res.cookies.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    secure: isSecureCookieContext(req),
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  return res;
}
