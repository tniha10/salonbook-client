import Link from "next/link";

export default function NotFound() {
  return (
    <section className="section">
      <div className="container">
        <div className="error-state" style={{ maxWidth: 620, margin: "0 auto" }}>
          <h1>Page not found</h1>
          <p>We could not find the page you were looking for.</p>
          <Link href="/" className="btn btn-primary btn-small">
            Back to home
          </Link>
        </div>
      </div>
    </section>
  );
}
