import type { Metadata } from "next";
import Link from "next/link";
import { getCurrentUser } from "@/lib/supabase/server";
import { logout } from "./auth/actions";
import "./globals.css";

export const metadata: Metadata = {
  title: "ReturnLoop",
  description: "Share rides around Kochi",
};

// The shared page frame: nav bar on top, footer at the bottom.
// Every page is rendered inside {children}.
export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();

  return (
    <html lang="en">
      <body>
        <header>
          <nav>
            <div className="logo">ReturnLoop</div>
            <ul className="nav-links">
              <li><Link href="/">Home</Link></li>
              <li><Link href="/get_ride">Get a Ride</Link></li>
              <li><Link href="/pooling">Pooling</Link></li>
            </ul>
            <div className="auth-buttons">
              {user ? (
                <>
                  <span>Welcome, {user.name}</span>
                  <form action={logout}>
                    <button type="submit" className="logout">Log Out</button>
                  </form>
                </>
              ) : (
                <>
                  <Link href="/login"><button className="login">Log In</button></Link>
                  <Link href="/signup"><button className="signup">Sign Up</button></Link>
                </>
              )}
            </div>
          </nav>
        </header>
        <main>{children}</main>
        <footer>
          <p>&copy; {new Date().getFullYear()} ReturnLoop. All rights reserved.</p>
        </footer>
      </body>
    </html>
  );
}
