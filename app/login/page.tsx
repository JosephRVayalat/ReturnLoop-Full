import Link from "next/link";
import { redirect } from "next/navigation";
import Flash from "@/components/Flash";
import { getCurrentUser } from "@/lib/supabase/server";
import { login } from "../auth/actions";

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  // Already logged in? Nothing to do here.
  if (await getCurrentUser()) redirect("/");

  return (
    <section className="hero">
      <Flash params={await searchParams} />
      <h1>Login to ReturnLoop</h1>
      <form className="auth-form" action={login}>
        <div className="form-group">
          <label htmlFor="loginEmail">Email</label>
          <input type="email" id="loginEmail" name="email" placeholder="Enter your email" required />
        </div>
        <div className="form-group">
          <label htmlFor="loginPassword">Password</label>
          <input type="password" id="loginPassword" name="password" placeholder="Enter your password" required />
        </div>
        <button type="submit">Login</button>
        <p>
          Don&apos;t have an account? <Link href="/signup">Signup here</Link>
        </p>
      </form>
    </section>
  );
}
