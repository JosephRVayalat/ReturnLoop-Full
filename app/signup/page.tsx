import Link from "next/link";
import { redirect } from "next/navigation";
import Flash from "@/components/Flash";
import { getCurrentUser } from "@/lib/supabase/server";
import { signup } from "../auth/actions";

export default async function SignupPage({ searchParams }: PageProps<"/signup">) {
  // Already logged in? Nothing to do here.
  if (await getCurrentUser()) redirect("/");

  return (
    <section className="hero">
      <Flash params={await searchParams} />
      <h1>Signup for ReturnLoop</h1>
      <form className="auth-form" action={signup}>
        <div className="form-group">
          <label htmlFor="signupName">Name</label>
          <input type="text" id="signupName" name="name" placeholder="Enter your name" required />
        </div>
        <div className="form-group">
          <label htmlFor="signupEmail">Email</label>
          <input type="email" id="signupEmail" name="email" placeholder="Enter your email" required />
        </div>
        <div className="form-group">
          <label htmlFor="signupPhone">Phone Number</label>
          <input type="tel" id="signupPhone" name="phone" placeholder="Enter your phone number" required />
        </div>
        <div className="form-group">
          <label htmlFor="signupGender">Gender</label>
          <select id="signupGender" name="gender" required defaultValue="">
            <option value="" disabled>Select your gender</option>
            <option value="male">Male</option>
            <option value="female">Female</option>
            <option value="other">Other</option>
            <option value="prefer_not_to_say">Prefer not to say</option>
          </select>
        </div>
        <div className="form-group">
          <label htmlFor="signupPassword">Password</label>
          <input type="password" id="signupPassword" name="password" placeholder="Create a password (6+ characters)" minLength={6} required />
        </div>
        <button type="submit">Signup</button>
        <p>
          Already have an account? <Link href="/login">Login here</Link>
        </p>
      </form>
    </section>
  );
}
