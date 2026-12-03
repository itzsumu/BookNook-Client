
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { authClient } from "@/lib/auth-client";

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [theme, setTheme] = useState("light");
  const pathname = usePathname();

  const { data: session, isPending } = authClient.useSession();
  const user = session?.user;

  useEffect(() => {
    const savedTheme = localStorage.getItem("booknook-theme") || "light";

    setTheme(savedTheme);
    document.documentElement.setAttribute("data-theme", savedTheme);
  }, []);

  const toggleTheme = () => {
    const newTheme = theme === "light" ? "dark" : "light";

    setTheme(newTheme);
    localStorage.setItem("booknook-theme", newTheme);
    document.documentElement.setAttribute("data-theme", newTheme);
  };

  const handleLogout = async () => {
    await authClient.signOut();
    setAccountOpen(false);
    setMenuOpen(false);
  };

  const navLinks = [
    { name: "Home", href: "/" },
    { name: "All Books", href: "/books" },
    { name: "Add Book", href: "/add-book" },
    { name: "My Books", href: "/my-books" },
    { name: "My Borrows", href: "/my-borrows" },
  ];

  const isActive = (href) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(href + "/");
  };

  return (
    <header className="site-header">
      <nav className="navbar">
        <Link
          href="/"
          className="brand"
          onClick={() => {
            setMenuOpen(false);
            setAccountOpen(false);
          }}
        >
          <span className="brand-icon">B.</span>
          <span>BookNook</span>
        </Link>

        <button
          className="menu-toggle"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle navigation menu"
          aria-expanded={menuOpen}
          type="button"
        >
          {menuOpen ? "✕" : "☰"}
        </button>

        <div className={`nav-links ${menuOpen ? "menu-open" : ""}`}>
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={isActive(link.href) ? "nav-active" : ""}
              onClick={() => {
                setMenuOpen(false);
                setAccountOpen(false);
              }}
            >
              {link.name}
            </Link>
          ))}
        </div>

        <div className="nav-actions">
          <button
            type="button"
            className="theme-toggle"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
            title={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
          >
            {theme === "light" ? "🌙" : "☀️"}
            <span>{theme === "light" ? "Dark" : "Light"}</span>
          </button>

          {!isPending &&
            (user ? (
              <div className="account-menu-wrapper">
                <button
                  type="button"
                  className={`user-greeting ${
                    isActive("/profile") ? "profile-active" : ""
                  }`}
                  onClick={() => setAccountOpen(!accountOpen)}
                  aria-expanded={accountOpen}
                >
                  {user.image ? (
                    <img
                      src={user.image}
                      alt="Profile"
                      className="nav-avatar"
                    />
                  ) : (
                    <span className="nav-avatar-placeholder">
                      {(user.name || user.email || "U")
                        .charAt(0)
                        .toUpperCase()}
                    </span>
                  )}

                  <span>Hi, {user.name || "Reader"}</span>
                  <span className="account-chevron">
                    {accountOpen ? "⌃" : "⌄"}
                  </span>
                </button>

                {accountOpen && (
                  <div className="account-dropdown">
                    <div className="account-dropdown-user">
                      {user.image ? (
                        <img
                          src={user.image}
                          alt="Profile"
                          className="account-dropdown-avatar"
                        />
                      ) : (
                        <div className="account-dropdown-avatar account-avatar-placeholder">
                          {(user.name || user.email || "U")
                            .charAt(0)
                            .toUpperCase()}
                        </div>
                      )}

                      <div className="account-dropdown-details">
                        <strong>{user.name || "BookNook Reader"}</strong>
                        <span>{user.email}</span>
                      </div>
                    </div>

                    <div className="account-dropdown-divider"></div>

                    <Link
                      href="/profile"
                      className={`account-dropdown-link ${
                        isActive("/profile") ? "account-dropdown-active" : ""
                      }`}
                      onClick={() => {
                        setAccountOpen(false);
                        setMenuOpen(false);
                      }}
                    >
                      <span>⚙</span>
                      Personal Account
                    </Link>

                    <button
                      type="button"
                      className="account-dropdown-logout"
                      onClick={handleLogout}
                    >
                      <span>↪</span>
                      Log out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <>
                <Link
                  href="/login"
                  className="login-link"
                  onClick={() => setMenuOpen(false)}
                >
                  Log in
                </Link>

                <Link
                  href="/register"
                  className="nav-button"
                  onClick={() => setMenuOpen(false)}
                >
                  Get Started <span>↗</span>
                </Link>
              </>
            ))}
        </div>
      </nav>
    </header>
  );
}
