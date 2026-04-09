import type { ReactNode } from "react";
import { AppNav } from "./app-nav";
import styles from "./app-shell.module.css";

type AppShellProps = {
  children: ReactNode;
  title: string;
  subtitle?: string;
};

export function AppShell({ children, title, subtitle }: AppShellProps) {
  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <AppNav />
        <p className={styles.kicker}>Ekraf Lab Dashboard</p>
        <h1>{title}</h1>
        {subtitle ? <p className={styles.subtitle}>{subtitle}</p> : null}
      </header>
      <section className={styles.content}>{children}</section>
    </div>
  );
}
