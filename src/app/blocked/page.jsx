import Link from "next/link";

export default function BlockedPage() {
  return (
    <section className="section">
      <div className="container">
        <div className="error-state" style={{ maxWidth: 620, margin: "0 auto" }}>
          <h1>Access paused</h1>
          <p>Your account has been blocked by the salon administrator.</p>
          <p className="muted">Please contact the salon if you think this is a mistake.</p>
          <Link href="/" className="btn btn-outline btn-small">
            Back to home
          </Link>
        </div>
      </div>
    </section>
  );
}
