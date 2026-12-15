import Flash from "@/components/Flash";
import { bookRide } from "./actions";

export default async function GetRidePage({ searchParams }: PageProps<"/get_ride">) {
  return (
    <section className="hero">
      <Flash params={await searchParams} />
      <h1>Get a Ride with ReturnLoop</h1>
      <p>Your journey, your way. Book a ride now!</p>
      <form className="auth-form" action={bookRide}>
        <div className="form-group">
          <label htmlFor="location">Pickup Location</label>
          <input type="text" id="location" name="start_location" placeholder="Enter your location" required />
        </div>
        <div className="form-group">
          <label htmlFor="destination">Destination</label>
          <input type="text" id="destination" name="destination" placeholder="Enter your destination" required />
        </div>
        <button type="submit">Book Ride</button>
      </form>
    </section>
  );
}
