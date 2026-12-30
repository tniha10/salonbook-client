"use client";

import Link from "next/link";

export default function ErrorPage({ reset }) {
  return (
    <section className="section">
      <div className="container">
        <div className="error-state">
          <h2>Something went wrong</h2>
          <p>We could not show this page. Please try again.</p>
          <div className="button-row">
            <button type="button" className="btn btn-primary" onClick={() => reset()}>
              Try Again
            </button>
            <Link href="/" className="btn btn-outline">
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
