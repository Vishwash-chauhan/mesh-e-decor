import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import {
  ADMIN_COOKIE_NAME,
  createSignedSessionToken,
  verifyPasscode,
  verifySignedSessionToken,
} from "@/lib/adminAuth";

export async function POST(req: Request) {
  try {
    const { passcode } = await req.json();

    if (!passcode || typeof passcode !== "string" || !verifyPasscode(passcode)) {
      return NextResponse.json(
        { success: false, message: "Invalid atelier passcode" },
        { status: 401 }
      );
    }

    const isHttps =
      req.url.startsWith("https://") ||
      req.headers.get("x-forwarded-proto") === "https";

    const cookieStore = await cookies();
    cookieStore.set(ADMIN_COOKIE_NAME, createSignedSessionToken(), {
      httpOnly: true,
      secure: isHttps,
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 7, // 7 days
      path: "/",
    });

    return NextResponse.json({ success: true, message: "Authenticated successfully" });
  } catch (error) {
    console.error("Admin auth error:", error);
    return NextResponse.json(
      { success: false, message: "Authentication failed" },
      { status: 500 }
    );
  }
}

export async function GET() {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME);

  if (verifySignedSessionToken(token?.value)) {
    return NextResponse.json({ authenticated: true });
  }

  return NextResponse.json({ authenticated: false }, { status: 401 });
}

export async function DELETE() {
  const cookieStore = await cookies();
  cookieStore.delete(ADMIN_COOKIE_NAME);
  return NextResponse.json({ success: true, message: "Logged out successfully" });
}
