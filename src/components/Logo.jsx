import Link from "next/link";

export default function Logo({ href = "/" }) {
  return (
    <Link href={href} className="logo" aria-label="BeautyNest home">
      <svg className="logo-mark" viewBox="0 0 40 40" aria-hidden="true" focusable="false">
        <circle className="logo-circle" cx="20" cy="20" r="18" />
        <g className="logo-petals">
          <path d="M20 20C14 15 14 10 20 8C26 10 26 15 20 20Z" />
          <path d="M20 20C25 14 30 14 32 20C30 26 25 26 20 20Z" />
          <path d="M20 20C26 25 26 30 20 32C14 30 14 25 20 20Z" />
          <path d="M20 20C15 26 10 26 8 20C10 14 15 14 20 20Z" />
        </g>
        <circle className="logo-center" cx="20" cy="20" r="3" />
      </svg>
      <span>BeautyNest</span>
    </Link>
  );
}
