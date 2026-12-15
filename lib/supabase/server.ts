import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

// Creates a Supabase client for use on the server (pages, server actions, routes).
// It reads and writes the login cookies so Supabase knows who the user is.
export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options),
            );
          } catch {
            // Called from a page render, where cookies can't be set.
            // That's fine: proxy.ts refreshes the session on every request.
          }
        },
      },
    },
  );
}

// Returns the logged-in user and their display name, or null if nobody is logged in.
export async function getCurrentUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;
  const name = (user.user_metadata?.name as string | undefined) ?? user.email ?? "";
  return { id: user.id, email: user.email, name };
}
