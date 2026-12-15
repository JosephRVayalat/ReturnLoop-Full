"use server";

import { createClient, getCurrentUser } from "@/lib/supabase/server";
import { redirectWithError, redirectWithMessage } from "@/lib/redirect";
import { shortestRoute } from "@/lib/routes";

export async function bookRide(formData: FormData) {
  const user = await getCurrentUser();
  if (!user) redirectWithError("/login", "Please log in to book a ride.");

  const start = String(formData.get("start_location") ?? "");
  const destination = String(formData.get("destination") ?? "");

  if (start === destination) {
    redirectWithError("/get_ride", "Pickup and destination must be different.");
  }
  const route = shortestRoute(start, destination);
  if (!route) redirectWithError("/get_ride", "Please choose locations from the list.");

  const supabase = await createClient();
  const { error } = await supabase.from("rides").insert({
    user_id: user.id,
    start_location: start,
    destination,
    distance_km: route.distance,
  });
  if (error) redirectWithError("/get_ride", `Could not save your ride: ${error.message}`);

  redirectWithMessage(
    "/get_ride",
    `Ride booked! ${start} to ${destination} is ${route.distance} km (via ${route.path.join(" → ")}).`,
  );
}
