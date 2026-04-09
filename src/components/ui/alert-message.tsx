"use client";

import { useEffect } from "react";
import styles from "./alert-message.module.css";

type AlertMessageProps = {
  tone: "success" | "error";
  message?: string | null;
  onClose?: () => void;
  autoHideMs?: number;
};

export function AlertMessage({
  tone,
  message,
  onClose,
  autoHideMs = 4500,
}: AlertMessageProps) {
  useEffect(() => {
    if (!message || !onClose) return;
    const timer = window.setTimeout(() => {
      onClose();
    }, autoHideMs);
    return () => window.clearTimeout(timer);
  }, [message, onClose, autoHideMs]);

  if (!message) return null;

  return (
    <div
      role="alert"
      className={`${styles.alert} ${tone === "success" ? styles.success : styles.error}`}
    >
      <p className={styles.content}>{message}</p>
      <button
        type="button"
        onClick={onClose}
        aria-label="Tutup notifikasi"
        className={styles.closeButton}
      >
        ×
      </button>
    </div>
  );
}
