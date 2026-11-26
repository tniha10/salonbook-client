"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { authClient, useSession } from "@/lib/auth-client";
import Logo from "./Logo";
import { useToast } from "./ToastProvider";

export default function Navbar() {
  const { data: session } = useSession();
  const pathname = usePathname();
  const router = useRouter();
  const toast = useToast();
  const profileRef = useRef(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [logoutLoading, setLogoutLoading] = useState(false);

  useEffect(() => {
    setMenuOpen(false);
    setProfileOpen(false);
  }, [pathname]);

  useEffect(() => {
    function handleKey(event) {
      if (event.key === "Escape") {
        setMenuOpen(false);
        setProfileOpen(false);
      }
    }

    function handleOutsideClick(event) {
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setProfileOpen(false);
      }
    }

    window.addEventListener("keydown", handleKey);
    document.addEventListener("mousedown", handleOutsideClick);

    return () => {
      window.removeEventListener("keydown", handleKey);
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, []);

  const user = session?.user;
  const dashboardLink = user?.role === "admin" ? "/dashboard/admin" : "/dashboard/customer";

  async function logout() {
    try {
      setLogoutLoading(true);
      await authClient.signOut();
      setProfileOpen(false);
      setMenuOpen(false);
      toast("Signed out.");
      router.push("/");
      router.refresh();
    } catch (error) {
      toast(error.message || "Could not sign out.", "error");
    } finally {
      setLogoutLoading(false);
    }
  }

  return (
    <header className="site-header">
      <div className="container navbar">
        <Logo />

        <button
          className="menu-toggle"
          onClick={() => setMenuOpen((open) => !open)}
          aria-label="Toggle navigation menu"
          aria-expanded={menuOpen}
          aria-controls={menuOpen ? "mobile-navigation" : undefined}
        >
          ☰
        </button>

        <nav className="nav-links" aria-label="Main navigation">
          <Link
            href="/"
            className={`nav-link ${pathname === "/" ? "active" : ""}`}
            aria-current={pathname === "/" ? "page" : undefined}
          >
            Home
          </Link>
          <Link
            href="/services"
            className={`nav-link ${pathname.startsWith("/services") ? "active" : ""}`}
            aria-current={pathname.startsWith("/services") ? "page" : undefined}
          >
            Browse Services
          </Link>
        </nav>

        <div className="nav-actions">
          {user ? (
            <div className="profile-menu" ref={profileRef}>
              <button
                className="profile-button"
                onClick={() => setProfileOpen((open) => !open)}
                aria-expanded={profileOpen}
                aria-haspopup="menu"
                aria-controls={profileOpen ? "profile-menu" : undefined}
              >
                {user.image ? (
                  <img src={user.image} alt="" className="avatar" />
                ) : (
                  <span className="avatar">{user.name?.charAt(0).toUpperCase()}</span>
                )}
                <span>{user.name?.split(" ")[0]}</span>
              </button>

              {profileOpen && (
                <div id="profile-menu" className="dropdown" role="menu">
                  <div className="dropdown-name">{user.name}</div>
                  <Link href={dashboardLink} className="dropdown-item" role="menuitem">
                    Dashboard
                  </Link>
                  <button
                    className="dropdown-item"
                    onClick={logout}
                    disabled={logoutLoading}
                    role="menuitem"
                  >
                    {logoutLoading ? "Signing out..." : "Logout"}
                  </button>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link href="/sign-in" className="btn btn-outline btn-small">
                Sign In
              </Link>
              <Link href="/sign-up" className="btn btn-primary btn-small">
                Sign Up
              </Link>
            </>
          )}
        </div>
      </div>

      {menuOpen && (
        <nav id="mobile-navigation" className="mobile-menu" aria-label="Mobile navigation">
          <Link href="/" className="nav-link" onClick={() => setMenuOpen(false)}>
            Home
          </Link>
          <Link href="/services" className="nav-link" onClick={() => setMenuOpen(false)}>
            Browse Services
          </Link>
          {user ? (
            <>
              <Link href={dashboardLink} className="btn btn-primary" onClick={() => setMenuOpen(false)}>
                Dashboard
              </Link>
              <button className="btn btn-outline" onClick={logout} disabled={logoutLoading}>
                {logoutLoading ? "Signing out..." : "Logout"}
              </button>
            </>
          ) : (
            <>
              <Link href="/sign-in" className="btn btn-outline" onClick={() => setMenuOpen(false)}>
                Sign In
              </Link>
              <Link href="/sign-up" className="btn btn-primary" onClick={() => setMenuOpen(false)}>
                Sign Up
              </Link>
            </>
          )}
        </nav>
      )}
    </header>
  );
}
