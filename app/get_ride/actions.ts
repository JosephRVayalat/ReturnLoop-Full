"use server";

import { createClient, getCurrentUser } from "@/lib/supabase/server";
import { redirectWithError, redirectWithMessage } from "@/lib/redirect";

export async function bookRide(formData: FormData) {
  // Same as the Flask app: you don't have to be logged in to request a ride.
  const user = await getCurrentUser();
  const start = String(formData.get("start_location") ?? "").trim();
  const destination = String(formData.get("destination") ?? "").trim();

  const supabase = await createClient();
  const { error } = await supabase.from("rides").insert({
    user_id: user?.id ?? null,
    start_location: start,
    destination,
  });
  if (error) redirectWithError("/get_ride", `Could not save your ride: ${error.message}`);

  redirectWithMessage("/get_ride", "Ride request submitted successfully!");
}
