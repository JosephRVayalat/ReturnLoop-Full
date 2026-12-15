import Flash from "@/components/Flash";
import { createClient } from "@/lib/supabase/server";
import { createPool } from "./actions";

type PoolRow = {
  id: number;
  pickup: string;
  destination: string;
  date: string;
  profiles: { name: string } | null;
};

export default async function PoolingPage({ searchParams }: PageProps<"/pooling">) {
  const supabase = await createClient();

  // Every pool post, with the poster's name from the profiles table.
  const { data, error } = await supabase
    .from("pooling")
    .select("id, pickup, destination, date, profiles(name)")
    .order("pickup")
    .order("destination")
    .order("date");
  const pools = (data ?? []) as unknown as PoolRow[];

  return (
    <section className="hero">
      <Flash params={await searchParams} />
      <h1>Share Rides, Save More</h1>
      <p>Join others on your route and save money with ReturnLoop Pooling.</p>

      <form className="auth-form" action={createPool}>
        <div className="form-group">
          <label htmlFor="poolingLocation">Pickup Location</label>
          <input type="text" id="poolingLocation" name="location" placeholder="Enter your location" required />
        </div>
        <div className="form-group">
          <label htmlFor="poolingDestination">Destination</label>
          <input type="text" id="poolingDestination" name="destination" placeholder="Enter your destination" required />
        </div>
        <div className="form-group">
          <label htmlFor="poolingDate">Date</label>
          <input type="date" id="poolingDate" name="date" required />
        </div>
        <button type="submit">Find a Pool</button>
      </form>

      <div className="pooling-container">
        {error && <p className="flash error">Could not load pools: {error.message}</p>}
        {pools.length > 0 ? (
          pools.map((pool) => (
            <div className="pooling-card" key={pool.id}>
              <h3>
                From {pool.pickup} to {pool.destination}
              </h3>
              <p><strong>Date:</strong> {pool.date}</p>
              <p><strong>User:</strong> {pool.profiles?.name ?? ""}</p>
            </div>
          ))
        ) : (
          !error && <p>No pooling options available at the moment.</p>
        )}
      </div>
    </section>
  );
}
