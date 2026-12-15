import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

// The confirmation link in the signup email lands here.
// We swap the one-time code for a login session, then go to the home page.
export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      return NextResponse.redirect(`${origin}/?message=${encodeURIComponent("Email confirmed. You're logged in!")}`);
    }
  }

  return NextResponse.redirect(`${origin}/login?error=${encodeURIComponent("That confirmation link is invalid or has expired.")}`);
}
