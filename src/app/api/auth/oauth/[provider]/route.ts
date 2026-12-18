import { NextResponse } from "next/server";

export async function GET(
  req: Request,
  context: { params: Promise<{ provider: string }> }
) {
  const { provider } = await context.params;
  const origin = new URL(req.url).origin;

  if (provider === "google") {
    const clientId = process.env.GOOGLE_CLIENT_ID?.trim();
    if (clientId) {
      const redirectUri = `${origin}/api/auth/callback/google`;
      const url = new URL("https://accounts.google.com/o/oauth2/v2/auth");
      url.searchParams.set("client_id", clientId);
      url.searchParams.set("redirect_uri", redirectUri);
      url.searchParams.set("response_type", "code");
      url.searchParams.set("scope", "openid email profile");
      url.searchParams.set("prompt", "select_account");
      return NextResponse.redirect(url.toString());
    }
    return NextResponse.redirect(`${origin}/oauth/google`);
  }

  if (provider === "github") {
    const clientId = process.env.GITHUB_CLIENT_ID?.trim();
    if (clientId) {
      const redirectUri = `${origin}/api/auth/callback/github`;
      const url = new URL("https://github.com/login/oauth/authorize");
      url.searchParams.set("client_id", clientId);
      url.searchParams.set("redirect_uri", redirectUri);
      url.searchParams.set("scope", "read:user user:email");
      return NextResponse.redirect(url.toString());
    }
    return NextResponse.redirect(`${origin}/oauth/github`);
  }

  return NextResponse.redirect(`${origin}/login`);
}
