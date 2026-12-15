import Link from "next/link";
import Flash from "@/components/Flash";
import LocationSelect from "@/components/LocationSelect";
import { createClient, getCurrentUser } from "@/lib/supabase/server";
import { bookRide } from "./actions";

type RideRow = {
  id: number;
  start_location: string;
  destination: string;
  distance_km: number | null;
  created_at: string;
};

export default async function GetRidePage({ searchParams }: PageProps<"/get_ride">) {
  const user = await getCurrentUser();

  // Your 10 most recent rides.
  let rides: RideRow[] = [];
  if (user) {
    const supabase = await createClient();
    const { data } = await supabase
      .from("rides")
      .select("id, start_location, destination, distance_km, created_at")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(10);
    rides = data ?? [];
  }

  return (
    <section className="hero">
      <Flash params={await searchParams} />
      <h1>Get a Ride with ReturnLoop</h1>
      <p>Your journey, your way. Book a ride now!</p>
      {user ? (
        <>
          <form className="auth-form" action={bookRide}>
            <LocationSelect id="location" name="start_location" label="Pickup Location" />
            <LocationSelect id="destination" name="destination" label="Destination" />
            <button type="submit">Book Ride</button>
          </form>

          {rides.length > 0 && (
            <div className="pooling-container">
              <h2>Your recent rides</h2>
              {rides.map((ride) => (
                <div className="pooling-card" key={ride.id}>
                  <h3>
                    {ride.start_location} → {ride.destination}
                  </h3>
                  {ride.distance_km !== null && <p><strong>Distance:</strong> {ride.distance_km} km</p>}
                  <p><strong>Booked:</strong> {new Date(ride.created_at).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })}</p>
                </div>
              ))}
            </div>
          )}
        </>
      ) : (
        <p className="ride-result">
          <Link href="/login">Log in</Link> to book a ride.
        </p>
      )}
    </section>
  );
}
