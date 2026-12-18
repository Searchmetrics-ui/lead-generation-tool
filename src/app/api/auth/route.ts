import { NextResponse } from "next/server";
import { toggleUserAuth } from "@/lib/store";

export const AUTH_COOKIE = "signalscout_auth";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const provider = String(body.provider || "credentials");

    let name = String(body.name || "").trim();
    let email = String(body.email || "").trim();

    if (provider === "credentials") {
      const password = String(body.password || "");
      if (!email || !email.includes("@")) {
        return NextResponse.json(
          { error: "Please enter a valid work email address." },
          { status: 400 }
        );
      }
      if (password.length < 6) {
        return NextResponse.json(
          { error: "Password must be at least 6 characters." },
          { status: 400 }
        );
      }
      if (!name) {
        const prefix = email.split("@")[0] || "Founder";
        name = prefix.charAt(0).toUpperCase() + prefix.slice(1);
      }
    } else if (provider === "google") {
      email = email || "alex.morgan@gmail.com";
      name = name || "Alex Morgan (Google)";
    } else if (provider === "github") {
      email = email || "alexmorgan@users.noreply.github.com";
      name = name || "Alex Morgan (GitHub)";
    } else {
      return NextResponse.json(
        { error: "Unsupported auth provider." },
        { status: 400 }
      );
    }

    const user = toggleUserAuth({
      signedIn: true,
      name,
      email,
      company: "SignalScout Workspace",
    });

    const res = NextResponse.json({ ok: true, user, provider });
    res.cookies.set(
      AUTH_COOKIE,
      JSON.stringify({ name: user.name, email: user.email, provider }),
      {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 60 * 24 * 7,
      }
    );
    return res;
  } catch {
    return NextResponse.json(
      { error: "Authentication failed." },
      { status: 400 }
    );
  }
}

export async function DELETE() {
  toggleUserAuth({ signedIn: false });
  const res = NextResponse.json({ ok: true });
  res.cookies.delete(AUTH_COOKIE);
  return res;
}
