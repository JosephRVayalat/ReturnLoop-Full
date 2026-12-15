import Link from "next/link";
import Flash from "@/components/Flash";

export default async function Home({ searchParams }: PageProps<"/">) {
  return (
    <section className="hero">
      <Flash params={await searchParams} />
      <h1>Welcome to ReturnLoop</h1>
      <p>Your journey, your way. Choose your ride option below.</p>
      <div className="button-container">
        <Link href="/get_ride" className="large-button">Get a Ride</Link>
        <Link href="/pooling" className="large-button">Do Pooling</Link>
      </div>
    </section>
  );
}
