import Link from "next/link";
import Flash from "@/components/Flash";
import LocationSelect from "@/components/LocationSelect";
import { createClient, getCurrentUser } from "@/lib/supabase/server";
import { formatDate, todayInKochi } from "@/lib/dates";
import { isLocation } from "@/lib/routes";
import { createPool, deletePool, joinPool, leavePool } from "./actions";

type PoolRow = {
  id: number;
  pickup: string;
  destination: string;
  date: string;
  seats: number;
  distance_km: number | null;
  user_id: string | null;
  profiles: { name: string } | null;
  pool_members: { user_id: string }[];
};

const PAGE_SIZE = 50;

export default async function PoolingPage({ searchParams }: PageProps<"/pooling">) {
  const params = await searchParams;
  const user = await getCurrentUser();
  const supabase = await createClient();
  const today = todayInKochi();

  // Optional filters from the "Find a pool" form (they arrive in the URL).
  const from = typeof params.from === "string" && isLocation(params.from) ? params.from : "";
  const to = typeof params.to === "string" && isLocation(params.to) ? params.to : "";

  // Upcoming pools only, soonest first, with the poster's name and who joined.
  let query = supabase
    .from("pooling")
    .select("id, pickup, destination, date, seats, distance_km, user_id, profiles!pooling_user_id_fkey(name), pool_members(user_id)")
    .gte("date", today)
    .order("date")
    .order("pickup")
    .limit(PAGE_SIZE);
  if (from) query = query.eq("pickup", from);
  if (to) query = query.eq("destination", to);

  const { data, error } = await query;
  const pools = (data ?? []) as unknown as PoolRow[];

  return (
    <section className="hero">
      <Flash params={params} />
      <h1>Share Rides, Save More</h1>
      <p>Join others on your route and save money with ReturnLoop Pooling.</p>

      {user ? (
        <form className="auth-form" action={createPool}>
          <h2>Offer a pool</h2>
          <LocationSelect id="poolingLocation" name="location" label="Pickup Location" />
          <LocationSelect id="poolingDestination" name="destination" label="Destination" />
          <div className="form-group">
            <label htmlFor="poolingDate">Date</label>
            <input type="date" id="poolingDate" name="date" min={today} required />
          </div>
          <div className="form-group">
            <label htmlFor="poolingSeats">Seats available</label>
            <input type="number" id="poolingSeats" name="seats" min={1} max={6} defaultValue={3} required />
          </div>
          <button type="submit">Post Pool</button>
        </form>
      ) : (
        <p className="ride-result">
          <Link href="/login">Log in</Link> to post or join a pool.
        </p>
      )}

      {/* A plain GET form: submitting it just changes the URL to /pooling?from=...&to=... */}
      <form className="auth-form" method="get" action="/pooling">
        <h2>Find a pool</h2>
        <LocationSelect id="filterFrom" name="from" label="From" required={false} defaultValue={from} emptyLabel="Anywhere" />
        <LocationSelect id="filterTo" name="to" label="To" required={false} defaultValue={to} emptyLabel="Anywhere" />
        <button type="submit">Search</button>
        {(from || to) && (
          <p>
            <Link href="/pooling">Clear filters</Link>
          </p>
        )}
      </form>

      <div className="pooling-container">
        {error && <p className="flash error">Could not load pools: {error.message}</p>}
        {pools.length > 0
          ? pools.map((pool) => {
              const isMine = user?.id === pool.user_id;
              const joined = pool.pool_members.some((m) => m.user_id === user?.id);
              const seatsLeft = pool.seats - pool.pool_members.length;

              return (
                <div className="pooling-card" key={pool.id}>
                  <h3>
                    From {pool.pickup} to {pool.destination}
                  </h3>
                  <p><strong>Date:</strong> {formatDate(pool.date)}</p>
                  {pool.distance_km !== null && <p><strong>Distance:</strong> {pool.distance_km} km</p>}
                  <p><strong>Posted by:</strong> {isMine ? "You" : pool.profiles?.name ?? "Unknown"}</p>
                  <p><strong>Seats left:</strong> {seatsLeft} of {pool.seats}</p>

                  {user && (
                    <div className="card-actions">
                      {isMine ? (
                        <form action={deletePool.bind(null, pool.id)}>
                          <button type="submit" className="logout">Delete</button>
                        </form>
                      ) : joined ? (
                        <form action={leavePool.bind(null, pool.id)}>
                          <button type="submit">Leave</button>
                        </form>
                      ) : seatsLeft > 0 ? (
                        <form action={joinPool.bind(null, pool.id)}>
                          <button type="submit" className="logout">Join</button>
                        </form>
                      ) : (
                        <p>This pool is full.</p>
                      )}
                    </div>
                  )}
                </div>
              );
            })
          : !error && <p>No upcoming pools{from || to ? " match your search" : ""}.</p>}
        {pools.length === PAGE_SIZE && <p>Showing the next {PAGE_SIZE} pools. Use the search to narrow it down.</p>}
      </div>
    </section>
  );
}
