"use server";

import { headers } from "next/headers";
import { createClient } from "@/lib/supabase/server";
import { redirectWithError, redirectWithMessage } from "@/lib/redirect";

function field(formData: FormData, name: string): string {
  return String(formData.get(name) ?? "").trim();
}

const GENDERS = ["male", "female", "other", "prefer_not_to_say"];

export async function signup(formData: FormData) {
  const name = field(formData, "name");
  const email = field(formData, "email");
  const phone = field(formData, "phone");
  const gender = field(formData, "gender");
  const password = String(formData.get("password") ?? "");

  if (!name || !email || !phone || !GENDERS.includes(gender)) {
    redirectWithError("/signup", "Please fill in every field.");
  }
  if (password.length < 6) {
    redirectWithError("/signup", "Password must be at least 6 characters.");
  }

  const supabase = await createClient();
  const origin = (await headers()).get("origin") ?? "";

  // Supabase stores the password securely (hashed). The extra details go into
  // "metadata", and a database trigger copies them into the profiles table.
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { name, phone, gender },
      emailRedirectTo: `${origin}/auth/callback`,
    },
  });

  if (error) {
    redirectWithError("/signup", error.message);
  }

  // If email confirmation is on (Supabase's default), there is no session yet.
  if (!data.session) {
    redirectWithMessage("/login", "Signup successful! Check your email to confirm your account, then log in.");
  }
  redirectWithMessage("/", "Signup successful! You're logged in.");
}

export async function login(formData: FormData) {
  const email = field(formData, "email");
  const password = String(formData.get("password") ?? "");

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    redirectWithError("/login", "Login failed. Check your email or password.");
  }
  redirectWithMessage("/", "Login successful!");
}

export async function logout() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirectWithMessage("/", "Logged out successfully.");
}
