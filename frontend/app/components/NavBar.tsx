"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useTheme } from "./ThemeProvider";
import Breadcrumbs from "./Breadcrumbs";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "../context/AuthContext";
import CountryAPI from "./CountryAPI";
import Weather from "../lib/weather";
import { IBM_Plex_Mono } from "next/font/google";
import Image from "next/image";

const ipm = IBM_Plex_Mono({
  weight: ["400", "500", "600"],
  subsets: ["latin"],
});

export default function Navbar() {
  const { user, loading, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [feedsOpen, setFeedsOpen] = useState(false);

  const { theme, setTheme } = useTheme();
  const pathname = usePathname();
  const router = useRouter();

  const settingsRef = useRef<HTMLDivElement>(null);
  const feedsRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  // Close dropdowns when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      const target = event.target as Node;
      if (settingsRef.current && !settingsRef.current.contains(target)) {
        setSettingsOpen(false);
      }
      if (feedsRef.current && !feedsRef.current.contains(target)) {
        setFeedsOpen(false);
      }
      if (menuRef.current && !menuRef.current.contains(target)) {
        setMenuOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const toggleTheme = () => {
    setTheme(theme === "light" ? "dark" : "light");
  };

  const handleLogout = async () => {
    try {
      // 1. Fire server request to destroy httpOnly cookie tracking
      await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/auth/logout`, {
        method: "POST",
        credentials: "include",
      });
    } catch (error) {
      console.error("Server logout request failed:", error);
    } finally {
      // 2. Clear out your core context state engines locally
      if (logout) {
        await logout();
      }
      localStorage.removeItem("user");
      // 3. Kick user out back to login screen safely
      router.push("/");
      router.refresh();
    }
  };

  return (
    <>
      <nav
        className="navbar navbar-dark"
        style={{ backgroundColor: "var(--navbar-bg)" }}>
        <div className="container-fluid">
          <Link className="navbar-brand" href="/">
            🏠
          </Link>
          <div className={ipm.className}>
            <span className="text-secondary d-none d-md-inline-flex align-items-center me-3">
              {user ? (
                <span
                  className="fw-medium text-body"
                  style={{ fontSize: "0.875rem" }}>
                  Welcome,{" "}
                  <span className="fw-semibold">
                    {user.username}. Happy Surfing! 🏄🏼‍♀️
                  </span>
                </span>
              ) : null}
            </span>
          </div>

          <div className="d-flex align-items-center gap-7 gap-md-5">
            {/* User Info - Show if logged in */}
            {user && (
              <>
                <Link
                  className={`nav-link ${pathname === "/feeds/NewPost" ? "text-white" : ""}`}
                  href="/feeds/NewPost">
                  Write Post
                </Link>

                <Link
                  className={`nav-link ${pathname === "/dashboard" ? "text-white" : ""}`}
                  href="/dashboard">
                  Dashboard
                </Link>
              </>
            )}

            {/* Feeds/Posts Dropdown */}
            <div className="dropdown" ref={feedsRef}>
              <button
                className={`btn btn-link nav-link d-flex align-items-center p-0 ${feedsOpen ? "text-white" : ""}`}
                onClick={() => setFeedsOpen(!feedsOpen)}
                aria-expanded={feedsOpen}>
                Feeds/Posts
                <span className="ms-1">▼</span>
              </button>
              <div
                className={`dropdown-menu ${feedsOpen ? "show" : ""}`}
                style={{ position: "absolute", right: 0, top: "100%" }}>
                <div className="dropdown-inner">
                  {/* RSS Feeds Section */}
                  <small className="text-muted d-block mb-2">
                    <span>
                      <Image
                        src="https://upload.wikimedia.org/wikipedia/commons/4/43/Feed-icon.svg"
                        alt="rss_feed"
                        width={17}
                        height={17}
                      />{" "}
                      RSS Feeds
                    </span>
                  </small>
                  <div className="dropdown-item-wrapper">
                    <Link href="/rssfeed" className="dropdown-item">
                      View Feeds
                    </Link>
                  </div>
                  <small className="text-muted d-block mb-2">
                    <Image
                      src="https://upload.wikimedia.org/wikipedia/en/8/80/Wikipedia-logo-v2.svg"
                      alt="Wikipedia"
                      width={16}
                      height={16}
                    />
                    {""} Wikipedia
                  </small>
                  <div className="dropdown-item-wrapper">
                    <Link href="/wikiapi" className="dropdown-item">
                      Search on Wikipedia
                    </Link>
                  </div>

                  <div className="dropdown-divider"></div>

                  {/* Blog Posts Section */}
                  <small className="text-muted d-block mb-2">🗞️Blogs</small>
                  <div className="dropdown-item-wrapper">
                    <Link href="/feeds" className="dropdown-item">
                      View Posts
                    </Link>
                  </div>

                  <div className="dropdown-item-wrapper">
                    {user ? (
                      <Link href="/feeds/NewPost" className="dropdown-item">
                        Write Post
                      </Link>
                    ) : (
                      <button
                        className="dropdown-item"
                        disabled
                        style={{ opacity: 0.5, cursor: "not-allowed" }}
                        onClick={() => alert("Please login first")}>
                        Write Post
                      </button>
                    )}
                  </div>

                  {user?.role === "ADMIN" && (
                    <>
                      <div className="dropdown-divider">
                        <small className="text-muted d-block mb-2">
                          ⚙️ Site Management 2
                        </small>
                        <div className="dropdown-item-wrapper">
                          <Link href="/admin" className="dropdown-item">
                            📊 Manage Users
                          </Link>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Settings Dropdown - Always visible */}
          <div className="dropdown" ref={settingsRef}>
            <button
              className={`btn btn-link nav-link d-flex align-items-center p-0 ${settingsOpen ? "text-white" : ""}`}
              onClick={() => setSettingsOpen(!settingsOpen)}
              aria-expanded={settingsOpen}>
              Settings
              <span className="ms-1">▼</span>
            </button>
            <div
              className={`dropdown-menu ${settingsOpen ? "show" : ""}`}
              style={{ position: "absolute", right: 0, top: "100%" }}>
              <div className="dropdown-inner">
                <div className="mb-2">
                  <small className="text-muted d-block mb-2">Theme</small>
                  <div className="d-flex flex-column gap-1">
                    <button
                      className={`btn btn-sm ${theme === "light" ? "btn-primary" : "btn-outline-secondary"}`}
                      onClick={() => setTheme("light")}>
                      ☀️ Light Theme
                    </button>
                    <button
                      className={`btn btn-sm ${theme === "dark" ? "btn-primary" : "btn-outline-secondary"}`}
                      onClick={() => setTheme("dark")}>
                      🌙 Dark Theme
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* About - Always visible */}
          <Link
            className={`nav-link ${pathname === "/about" ? "text-white" : ""}`}
            href="/about">
            About
          </Link>

          {/* Theme Switch - Always visible */}
          <div className="form-check form-switch d-none d-md-block">
            <input
              className="form-check-input"
              type="checkbox"
              role="switch"
              id="themeSwitch"
              checked={theme === "dark"}
              onChange={toggleTheme}
            />
            <label className="form-check-label" htmlFor="themeSwitch">
              Dark Mode
            </label>
          </div>
          <CountryAPI />
          <Weather />

          {/* Auth Buttons */}
          {user ? (
            <button
              className="btn btn-outline-light btn-sm"
              onClick={handleLogout}>
              Logout
            </button>
          ) : (
            <Link href="/login" className="btn btn-primary btn-sm">
              Login
            </Link>
          )}

          {/* Mobile Menu Toggler */}
          <button
            className="navbar-toggler"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-expanded={menuOpen}
            aria-label="Toggle navigation">
            <span className="navbar-toggler-icon"></span>
          </button>
        </div>

        {/* Mobile Menu */}
        <div className="position-relative" ref={menuRef}>
          <div
            className={`dropdown-menu ${menuOpen ? "show" : ""}`}
            style={{
              right: 0,
              top: "100%",
              position: "absolute",
              width: "280px",
            }}>
            <div className="dropdown-inner">
              {user && (
                <div className="dropdown-item-text border-bottom pb-2 mb-2">
                  <strong>{user.username}</strong>
                  <br />
                  <span
                    className="badge bg-secondary-subtle text-secondary border border-secondary-subtle"
                    style={{ fontSize: "0.7rem", fontWeight: "500" }}>
                    {user.role}
                  </span>
                </div>
              )}
              <div className="dropdown-item-wrapper">
                <Link href="/" className="dropdown-item">
                  🏠 Home
                </Link>
              </div>
              <div className="dropdown-divider"></div>
              <small className="text-muted d-block px-3 mb-1">
                <span>
                  <Image
                    src="https://upload.wikimedia.org/wikipedia/commons/4/43/Feed-icon.svg"
                    alt="rss_feed"
                    width={17}
                    height={17}
                  />{" "}
                  RSS Feeds
                </span>
              </small>
              <div className="dropdown-item-wrapper">
                <Link href="/rssfeed" className="dropdown-item">
                  📡 RSS Feeds
                </Link>
              </div>
              <div className="dropdown-divider"></div>
              <small className="text-muted d-block px-3 mb-1">
                📝 Blog Posts
              </small>
              <div className="dropdown-item-wrapper">
                <Link href="/feeds" className="dropdown-item">
                  📚 View Posts
                </Link>
              </div>
              {user && (
                <>
                  <div className="dropdown-item-wrapper">
                    <Link href="/feeds/NewPost" className="dropdown-item">
                      ✏️ Write a Post
                    </Link>
                  </div>
                </>
              )}
              <div className="dropdown-divider"></div>
              <small className="text-muted d-block px-3 mb-1">
                <span
                  className="fw-bold"
                  style={{
                    fontFamily: "serif",
                    fontSize: "15px",
                    color: "#636466",
                  }}>
                  W
                </span>{" "}
                Wikipedia
              </small>
              <div className="dropdown-item-wrapper">
                <Link
                  href="/wikiapi"
                  className="dropdown-item d-flex align-items-center gap-2">
                  <i className="fa-brands fa-wikipedia-w text-secondary"></i>
                  <span>
                    <Image
                      src="https://upload.wikimedia.org/wikipedia/en/8/80/Wikipedia-logo-v2.svg"
                      alt="Wikipedia"
                      width={17}
                      height={17}
                    />
                    {""} Search on Wikipedia
                  </span>
                </Link>
              </div>
              <div className="dropdown-divider"></div>
              <div className="dropdown-item-wrapper">
                <Link href="/about" className="dropdown-item">
                  ℹ️ About
                </Link>
              </div>
              <div className="dropdown-item-wrapper">
                <button className="dropdown-item" onClick={toggleTheme}>
                  {theme === "light" ? "🌙 Dark Mode" : "☀️ Light Mode"}
                </button>
              </div>

              {user?.role === "ADMIN" && (
                <>
                  <div className="dropdown-divider"></div>
                  <div className="dropdown-item-wrapper">
                    <Link href="/admin" className="dropdown-item">
                      📊 Manage Users
                    </Link>
                  </div>
                </>
              )}
              {user && (
                <>
                  <div className="dropdown-divider"></div>
                  <div className="dropdown-item-wrapper">
                    <Link
                      href="/profile"
                      className="dropdown-item"
                      onClick={(e) => {
                        e.preventDefault();
                        alert("Feature under development check back soon!");
                      }}>
                      👤 Profile Settings
                    </Link>
                  </div>
                </>
              )}
              <div className="dropdown-divider"></div>
              {user ? (
                <div className="dropdown-item-wrapper">
                  <button
                    className="dropdown-item text-danger"
                    onClick={handleLogout}>
                    🚪 Logout
                  </button>
                </div>
              ) : (
                <div className="dropdown-item-wrapper">
                  <Link href="/login" className="dropdown-item text-primary">
                    🔑 Login / Register
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </nav>

      <div className="container mt-2">
        <Breadcrumbs path={pathname} />
      </div>
    </>
  );
}
