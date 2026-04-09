"use client";

import { useFormStatus } from "react-dom";
import styles from "./submit-button.module.css";

type SubmitButtonProps = {
  idleText: string;
  pendingText?: string;
  className?: string;
  disabled?: boolean;
};

export function SubmitButton({
  idleText,
  pendingText = "Memproses...",
  className,
  disabled = false,
}: SubmitButtonProps) {
  const { pending } = useFormStatus();
  const isDisabled = disabled || pending;

  return (
    <button type="submit" className={className} disabled={isDisabled}>
      <span className={styles.buttonInner}>
        {pending ? <span className={styles.spinner} aria-hidden="true" /> : null}
        {pending ? pendingText : idleText}
      </span>
    </button>
  );
}
