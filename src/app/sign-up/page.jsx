"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { useToast } from "@/components/ToastProvider";

export default function SignUpPage() {
  const router = useRouter();
  const toast = useToast();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [image, setImage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    if (name.trim().length < 2) {
      setError("Please enter your full name.");
      return;
    }

    if (password.length < 6 || !/[A-Z]/.test(password) || !/[a-z]/.test(password)) {
      setError("Password needs 6+ characters, one uppercase and one lowercase letter.");
      return;
    }

    try {
      setLoading(true);
      const result = await authClient.signUp.email({
        name: name.trim(),
        email: email.trim(),
        password,
        image: image.trim() || undefined,
      });

      if (result.error) {
        setError(result.error.message || "Could not create the account.");
        return;
      }

      toast("Your account is ready. Welcome to SalonBook!");
      router.push("/dashboard/customer");
      router.refresh();
    } catch (err) {
      setError(err.message || "Could not create the account.");
    } finally {
      setLoading(false);
    }
  }

  async function googleSignUp() {
    setError("");

    try {
      setGoogleLoading(true);
      const result = await authClient.signIn.social({
        provider: "google",
        callbackURL: `${window.location.origin}/dashboard`,
      });

      if (result?.error) {
        const message = result.error.message || "Could not start Google sign-up.";
        setError(message);
        toast(message, "error");
        setGoogleLoading(false);
      }
    } catch (err) {
      setError(err.message || "Could not start Google sign-up.");
      setGoogleLoading(false);
    }
  }

  return (
    <div className="auth-wrap">
      <div className="auth-card">
        <span className="eyebrow">Join SalonBook</span>
        <h1>Create an account</h1>
        <p className="muted">Book appointments and keep everything in one place.</p>

        {error && <div className="form-error">{error}</div>}

        <form onSubmit={handleSubmit} style={{ marginTop: 20 }}>
          <div className="form-group">
            <label htmlFor="name">Full name</label>
            <input
              id="name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Your full name"
              required
            />
          </div>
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
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />
            <span className="hint">At least 6 characters, one uppercase and one lowercase letter.</span>
          </div>
          <div className="form-group">
            <label htmlFor="image">Profile image URL (optional)</label>
            <input
              id="image"
              type="url"
              value={image}
              onChange={(event) => setImage(event.target.value)}
              placeholder="https://..."
            />
          </div>
          <button
            className="btn btn-primary"
            style={{ width: "100%" }}
            disabled={loading || googleLoading}
          >
            {loading ? "Creating account..." : "Sign Up"}
          </button>
        </form>

        <div className="divider">or</div>
        <button
          type="button"
          className="btn google-button"
          onClick={googleSignUp}
          disabled={loading || googleLoading}
        >
          {googleLoading ? "Connecting to Google..." : "Continue with Google"}
        </button>

        <p className="muted" style={{ marginTop: 20, marginBottom: 0 }}>
          Already registered? <Link href="/sign-in" className="btn-link">Sign in</Link>
        </p>
      </div>
    </div>
  );
}