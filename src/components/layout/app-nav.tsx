"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import styles from "./app-nav.module.css";

const baseLinks = [
  { href: "/", label: "Home" },
  { href: "/dashboard", label: "Dashboard" },
];

export function AppNav() {
  const pathname = usePathname();
  const router = useRouter();
  const [hasSession, setHasSession] = useState(false);

  const supabase = useMemo(() => createSupabaseBrowserClient(), []);

  useEffect(() => {
    let mounted = true;

    void supabase.auth.getSession().then(({ data }) => {
      if (mounted) {
        setHasSession(Boolean(data.session));
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setHasSession(Boolean(session));
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [supabase]);

  async function handleLogout() {
    await supabase.auth.signOut();
    router.replace("/login");
    router.refresh();
  }

  return (
    <nav className={styles.nav}>
      <div className={styles.links}>
        {baseLinks.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className={`${styles.link} ${
              pathname === link.href || pathname.startsWith(`${link.href}/`)
                ? styles.active
                : ""
            }`}
          >
            {link.label}
          </Link>
        ))}
      </div>
      <div className={styles.authActions}>
        {hasSession ? (
          <button type="button" onClick={handleLogout} className={`${styles.link} ${styles.primaryAction}`}>
            Logout
          </button>
        ) : (
          <Link
            href="/login"
            className={`${styles.link} ${pathname === "/login" ? styles.active : ""} ${styles.primaryAction}`}
          >
            Login
          </Link>
        )}
      </div>
    </nav>
  );
}
