"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import Loading from "./Loading";
import useAuthGuard from "@/hooks/useAuthGuard";

const customerLinks = [
  { href: "/dashboard/customer", label: "Overview" },
  { href: "/dashboard/customer/appointments", label: "My Appointments" },
  { href: "/dashboard/customer/payments", label: "Payment History" },
  { href: "/dashboard/customer/profile", label: "My Profile" },
];

const adminLinks = [
  { href: "/dashboard/admin", label: "Overview" },
  { href: "/dashboard/admin/services", label: "Manage Services" },
  { href: "/dashboard/admin/appointments", label: "Manage Appointments" },
  { href: "/dashboard/admin/users", label: "Manage Users" },
  { href: "/dashboard/admin/transactions", label: "Transactions" },
  { href: "/dashboard/admin/profile", label: "My Profile" },
];

export default function DashboardLayout({ role, title, subtitle, children }) {
  const { ready, user } = useAuthGuard(role);
  const pathname = usePathname();
  const links = role === "admin" ? adminLinks : customerLinks;
  const activeHref = links.reduce((best, link) => {
    const matches = pathname === link.href || pathname.startsWith(`${link.href}/`);
    return matches && link.href.length > best.length ? link.href : best;
  }, "");

  if (!ready) {
    return (
      <div className="container section-tight">
        <Loading text="Checking your account..." />
      </div>
    );
  }

  return (
    <div className="dashboard-shell">
      <aside className="sidebar">
        <div className="sidebar-title">{role === "admin" ? "Admin Dashboard" : "Customer Dashboard"}</div>
        <nav className="sidebar-links" aria-label="Dashboard navigation">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`sidebar-link ${activeHref === link.href ? "active" : ""}`}
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </aside>

      <section className="dashboard-main">
        <div className="dashboard-topbar">
          <div>
            <h1>{title}</h1>
            {subtitle && <p className="muted">{subtitle}</p>}
          </div>
          <span className="tag">Signed in as {user?.name}</span>
        </div>
        {children}
      </section>
    </div>
  );
}
