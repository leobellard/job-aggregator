"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import { Moon, Sun } from "lucide-react";
import { authApi } from "@/lib/api";
import type { User } from "@/lib/types";

const NAV_LINKS = [
  { href: "/jobs", label: "Offers" },
  { href: "/dashboard", label: "Dashboard" },
];

function NavLink({href, active, children}: {
  href: string;
  active: boolean;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className={`rounded-lg px-4 py-2.5 text-[15px] no-underline transition-colors ${
        active
          ? "bg-surface text-foreground font-semibold"
          : "text-muted hover:bg-surface hover:text-foreground"
      }`}
    >
      {children}
    </Link>
  );
}

function AuthLink({href, variant, children}: {
  href: string;
  variant: "outline" | "filled";
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className={`inline-flex h-10 items-center justify-center rounded-full px-4 text-[13px] font-semibold no-underline transition-all duration-150 ${
        variant === "outline"
          ? "border border-border text-foreground hover:bg-background hover:border-muted"
          : "bg-accent text-white hover:bg-accent-hover"
      }`}
    >
      {children}
    </Link>
  );
}

const AUTH_ROUTES = ["/login", "/register"];

export default function Navbar() {
  const pathname = usePathname();
  const [dark, setDark] = useState(false);
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    document.documentElement.dataset.theme = dark ? "dark" : "light";
  }, [dark]);

  useEffect(() => {
    authApi.me().then(setUser).catch(() => setUser(null));
  }, [pathname]);

  const handleLogout = async () => {
    await authApi.logout();
    setUser(null);
    window.location.href = "/";
  };

  if (AUTH_ROUTES.includes(pathname)) return null;

  return (
    <header className="flex items-center justify-between px-10 py-4.5 border-b border-border bg-surface sticky top-0 z-50">
      <Link
        href="/"
        className="flex items-center gap-2 no-underline text-foreground font-display text-2xl font-extrabold leading-none"
      >
        EuroTech
      </Link>

      {/* Nav links */}
      <nav className="flex gap-1.5 font-sans text-[15px]">
        {NAV_LINKS.map(({ href, label }) => {
          const active = pathname === href || pathname.startsWith(href + "/");
          return (
            <NavLink key={href} href={href} active={active}>
              {label}
            </NavLink>
          );
        })}
        {user?.role === "admin" && (
          <NavLink href="/admin" active={pathname === "/admin"}>
            Admin
          </NavLink>
        )}
      </nav>

      <div className="flex gap-2 items-center">
        <div className="inline-flex rounded-full bg-alt p-0.75">
          <button
            className="
              rounded-full border-0 bg-surface px-3 py-1.5 text-[13px] font-semibold
              leading-none text-text shadow-[0_1px_3px_rgba(0,0,0,0.08)]
            "
          >
            EN
          </button>
          <button
            disabled
            className="
              rounded-full border-0 bg-transparent px-3 py-1.5 text-[13px] font-semibold
              leading-none text-muted opacity-50 cursor-not-allowed
            "
          >
            FR
          </button>
        </div>

        {/* Theme */}
        <button
          aria-label="Toggle theme"
          onClick={() => setDark((d) => !d)}
          className="flex items-center justify-center w-10.5 h-10.5 rounded-full border border-border bg-surface text-foreground cursor-pointer text-sm"
        >
          {dark ? <Sun size={18} /> : <Moon size={18} />}
        </button>

        {user ? (
          <div className="flex items-center gap-2">
            <button
              onClick={handleLogout}
              className="inline-flex h-10 items-center justify-center rounded-full px-4 text-[13px] font-semibold border border-border text-foreground hover:bg-background hover:border-muted transition-all duration-150 cursor-pointer bg-transparent"
            >
              Logout
            </button>
          </div>
        ) : (
          <>
            <AuthLink href="/login" variant="outline">
              Sign In
            </AuthLink>
            <AuthLink href="/register" variant="filled">
              Register
            </AuthLink>
          </>
        )}
      </div>
    </header>
  );
}