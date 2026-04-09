"use client";

import { useState } from "react";
import styles from "./page.module.css";

type CopyCodeButtonProps = {
  content: string;
};

export function CopyCodeButton({ content }: CopyCodeButtonProps) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(content);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  }

  return (
    <button type="button" onClick={handleCopy} className={styles.copyButton}>
      {copied ? "Tersalin" : "Copy Code"}
    </button>
  );
}
