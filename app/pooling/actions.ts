"use server";

import { createClient, getCurrentUser } from "@/lib/supabase/server";
import { redirectWithError, redirectWithMessage } from "@/lib/redirect";

export async function createPool(formData: FormData) {
  // Same as the Flask app: you don't have to be logged in to post a pool.
  const user = await getCurrentUser();
  const pickup = String(formData.get("location") ?? "").trim();
  const destination = String(formData.get("destination") ?? "").trim();
  const date = String(formData.get("date") ?? "");

  const supabase = await createClient();
  const { error } = await supabase.from("pooling").insert({
    user_id: user?.id ?? null,
    pickup,
    destination,
    date,
  });
  if (error) redirectWithError("/pooling", `Could not save your pool: ${error.message}`);

  redirectWithMessage("/pooling", "Pooling request submitted successfully!");
}
