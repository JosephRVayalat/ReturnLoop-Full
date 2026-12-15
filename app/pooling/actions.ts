"use server";

import { createClient, getCurrentUser } from "@/lib/supabase/server";
import { redirectWithError, redirectWithMessage } from "@/lib/redirect";
import { shortestRoute } from "@/lib/routes";
import { todayInKochi } from "@/lib/dates";

export async function createPool(formData: FormData) {
  const user = await getCurrentUser();
  if (!user) redirectWithError("/login", "Please log in to post a pool.");

  const pickup = String(formData.get("location") ?? "");
  const destination = String(formData.get("destination") ?? "");
  const date = String(formData.get("date") ?? "");
  const seats = Number(formData.get("seats"));

  if (pickup === destination) {
    redirectWithError("/pooling", "Pickup and destination must be different.");
  }
  const route = shortestRoute(pickup, destination);
  if (!route) redirectWithError("/pooling", "Please choose locations from the list.");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || date < todayInKochi()) {
    redirectWithError("/pooling", "Please choose today or a future date.");
  }
  if (!Number.isInteger(seats) || seats < 1 || seats > 6) {
    redirectWithError("/pooling", "Seats must be between 1 and 6.");
  }

  const supabase = await createClient();
  const { error } = await supabase.from("pooling").insert({
    user_id: user.id,
    pickup,
    destination,
    date,
    seats,
    distance_km: route.distance,
  });
  if (error) redirectWithError("/pooling", `Could not save your pool: ${error.message}`);

  redirectWithMessage("/pooling", "Your pool is posted!");
}

export async function joinPool(poolId: number) {
  const user = await getCurrentUser();
  if (!user) redirectWithError("/login", "Please log in to join a pool.");

  const supabase = await createClient();
  const { error } = await supabase.from("pool_members").insert({ pool_id: poolId, user_id: user.id });
  // The database refuses if the pool is full, is your own, or you already joined.
  if (error) redirectWithError("/pooling", "Couldn't join that pool. It may be full, or you're already in it.");

  redirectWithMessage("/pooling", "You joined the pool!");
}

export async function leavePool(poolId: number) {
  const user = await getCurrentUser();
  if (!user) redirectWithError("/login", "Please log in first.");

  const supabase = await createClient();
  const { error } = await supabase.from("pool_members").delete().eq("pool_id", poolId).eq("user_id", user.id);
  if (error) redirectWithError("/pooling", `Couldn't leave the pool: ${error.message}`);

  redirectWithMessage("/pooling", "You left the pool.");
}

export async function deletePool(poolId: number) {
  const user = await getCurrentUser();
  if (!user) redirectWithError("/login", "Please log in first.");

  const supabase = await createClient();
  // The database only lets you delete your own pools.
  const { error } = await supabase.from("pooling").delete().eq("id", poolId).eq("user_id", user.id);
  if (error) redirectWithError("/pooling", `Couldn't delete the pool: ${error.message}`);

  redirectWithMessage("/pooling", "Pool deleted.");
}
