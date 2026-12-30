"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { useToast } from "@/components/ToastProvider";

function safeRedirect(value, fallback) {
  if (!value || typeof value !== "string") return fallback;
  if (!value.startsWith("/") || value.startsWith("//")) return fallback;
  return value;
}

function SignInForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const toast = useToast();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const requestedRedirect = searchParams.get("redirect");

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    if (!email || !password) {
      setError("Please enter your email and password.");
      return;
    }

    try {
      setLoading(true);
      const { data, error: signInError } = await authClient.signIn.email({ email, password });

      if (signInError) {
        setError(signInError.message || "Invalid email or password.");
        return;
      }

      if (data?.user?.isBlocked) {
        // End the session that signIn.email just created before showing the error.
        await authClient.signOut();
        setError("Your account has been blocked. Please contact the salon.");
        return;
      }

      const dashboard = data?.user?.role === "admin" ? "/dashboard/admin" : "/dashboard/customer";
      toast("Welcome back to SalonBook.");
      router.push(safeRedirect(requestedRedirect, dashboard));
      router.refresh();
    } catch (err) {
      setError(err.message || "Could not sign in.");
    } finally {
      setLoading(false);
    }
  }

  async function googleSignIn() {
    setError("");

    try {
      setGoogleLoading(true);
      const redirect = safeRedirect(requestedRedirect, "/dashboard");

      const result = await authClient.signIn.social({
        provider: "google",
        callbackURL: `${window.location.origin}${redirect}`,
      });

      if (result?.error) {
        const message =
          result.error.message || `Could not start Google sign-in (error ${result.error.status}).`;
        setError(message);
        toast(message, "error");
        setGoogleLoading(false);
      }
    } catch (err) {
      setError(err.message || "Could not start Google sign-in.");
      setGoogleLoading(false);
    }
  }

  return (
    <div className="auth-wrap">
      <div className="auth-card">
        <span className="eyebrow">Welcome back</span>
        <h1>Sign in</h1>
        <p className="muted">Continue managing your salon bookings.</p>

        {error && <div className="form-error">{error}</div>}

        <form onSubmit={handleSubmit} style={{ marginTop: 20 }}>
          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Your password"
              required
            />
          </div>
          <label style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16 }}>
            <input
              type="checkbox"
              style={{ width: "auto" }}
              checked={showPassword}
              onChange={(event) => setShowPassword(event.target.checked)}
            />
            Show password
          </label>
          <button className="btn btn-primary" style={{ width: "100%" }} disabled={loading || googleLoading}>
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>

        <div className="divider">or</div>
        <button
          className="btn google-button"
          onClick={googleSignIn}
          disabled={loading || googleLoading}
        >
          {googleLoading ? "Connecting to Google..." : "Continue with Google"}
        </button>

        <p className="muted" style={{ marginTop: 20, marginBottom: 0 }}>
          New here? <Link href="/sign-up" className="btn-link">Create an account</Link>
        </p>
      </div>
    </div>
  );
}

export default function SignInPage() {
  return (
    <Suspense fallback={<div className="auth-wrap"><p>Loading...</p></div>}>
      <SignInForm />
    </Suspense>
  );
}
