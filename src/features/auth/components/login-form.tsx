"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { FormField } from "@/components/ui/form-field";
import { InlineSpinner } from "@/components/ui/inline-spinner";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import styles from "./login-form.module.css";

const OTP_RESEND_COOLDOWN_SECONDS = 60;

function normalizeAuthError(message: string) {
  const lower = message.toLowerCase();

  if (
    lower.includes("security purposes") ||
    lower.includes("rate limit") ||
    lower.includes("too many requests") ||
    lower.includes("over_email_send_rate_limit")
  ) {
    return `Terlalu banyak permintaan OTP. Tunggu sekitar ${OTP_RESEND_COOLDOWN_SECONDS} detik lalu coba lagi.`;
  }

  if (lower.includes("email not confirmed") || lower.includes("signup is disabled")) {
    return "Email belum terdaftar sebagai peserta atau akun tidak diizinkan login.";
  }

  return message;
}

export function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [otpToken, setOtpToken] = useState("");
  const [isOtpSent, setIsOtpSent] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [info, setInfo] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [resendCooldownUntil, setResendCooldownUntil] = useState<number | null>(null);
  const [currentTime, setCurrentTime] = useState(() => Date.now());

  const resendRemainingSeconds = resendCooldownUntil
    ? Math.max(0, Math.ceil((resendCooldownUntil - currentTime) / 1000))
    : 0;

  useEffect(() => {
    if (!resendCooldownUntil) return;
    const timer = window.setInterval(() => {
      setCurrentTime(Date.now());
    }, 1000);

    return () => window.clearInterval(timer);
  }, [resendCooldownUntil]);

  const isResendBlocked = resendRemainingSeconds > 0;

  function startOtpCooldown() {
    const now = Date.now();
    setCurrentTime(now);
    setResendCooldownUntil(now + OTP_RESEND_COOLDOWN_SECONDS * 1000);
  }

  async function handleSendOtp() {
    if (isResendBlocked) {
      setError(`Tunggu ${resendRemainingSeconds} detik sebelum kirim ulang OTP.`);
      return;
    }

    setIsSubmitting(true);
    setError(null);
    setInfo(null);

    try {
      const supabase = createSupabaseBrowserClient();

      const redirectTo =
        typeof window !== "undefined"
          ? `${window.location.origin}/auth/callback?next=/dashboard`
          : undefined;

      const { error: signInError } = await supabase.auth.signInWithOtp({
        email,
        options: {
          shouldCreateUser: false,
          emailRedirectTo: redirectTo,
        },
      });

      if (signInError) {
        setError(normalizeAuthError(signInError.message));
        setIsSubmitting(false);
        return;
      }

      setIsOtpSent(true);
      startOtpCooldown();
      setInfo(
        "OTP sudah dikirim. Cek email Anda, lalu login dengan klik magic link atau masukkan kode OTP di bawah.",
      );
      setIsSubmitting(false);
    } catch (caughtError) {
      const message =
        caughtError instanceof Error
          ? `${caughtError.message}. Restart Next.js server setelah update .env.local.`
          : "Gagal login karena konfigurasi environment.";
      setError(message);
      setIsSubmitting(false);
    }
  }

  async function handleVerifyOtp() {
    setIsSubmitting(true);
    setError(null);
    setInfo(null);

    try {
      const supabase = createSupabaseBrowserClient();
      const { error: verifyError } = await supabase.auth.verifyOtp({
        email,
        token: otpToken,
        type: "email",
      });

      if (verifyError) {
        setError(normalizeAuthError(verifyError.message));
        setIsSubmitting(false);
        return;
      }

      router.replace("/dashboard");
      router.refresh();
    } catch (caughtError) {
      const message =
        caughtError instanceof Error
          ? `${caughtError.message}. Restart Next.js server setelah update .env.local.`
          : "Gagal verifikasi OTP karena konfigurasi environment.";
      setError(message);
      setIsSubmitting(false);
    }
  }

  async function handleRequestOtp(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!email.trim()) {
      setError("Email wajib diisi.");
      return;
    }

    const isValidEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
    if (!isValidEmail) {
      setError("Format email tidak valid.");
      return;
    }

    if (!isOtpSent) {
      await handleSendOtp();
      return;
    }

    if (!otpToken.trim()) {
      setError("Masukkan kode OTP dari email Anda.");
      return;
    }

    await handleVerifyOtp();
  }

  return (
    <form onSubmit={handleRequestOtp} className={styles.form}>
      <FormField
        label="Email"
        name="email"
        type="email"
        placeholder="nama@email.com"
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        required
      />
      {isOtpSent ? (
        <FormField
          label="Kode OTP"
          name="otp"
          type="text"
          placeholder="Masukkan kode OTP dari email"
          value={otpToken}
          onChange={(event) => setOtpToken(event.target.value)}
          required
        />
      ) : null}

      {info ? <p className={styles.info}>{info}</p> : null}
      {error ? <p className={styles.error}>{error}</p> : null}
      {isOtpSent && isResendBlocked ? (
        <p className={styles.hint}>Kirim ulang OTP tersedia dalam {resendRemainingSeconds} detik.</p>
      ) : null}

      <div className={styles.actions}>
        <button
          type="submit"
          className={styles.button}
          disabled={isSubmitting}
        >
          {isSubmitting ? <InlineSpinner size={13} /> : null}
          {isSubmitting
            ? "Memproses..."
            : isOtpSent
              ? "Verifikasi OTP"
              : "Kirim OTP"}
        </button>
        {isOtpSent ? (
          <button
            type="button"
            className={styles.buttonGhost}
            disabled={isSubmitting || isResendBlocked}
            onClick={handleSendOtp}
          >
            {isSubmitting ? <InlineSpinner size={13} /> : null}
            {isResendBlocked ? `Kirim Ulang (${resendRemainingSeconds}s)` : "Kirim Ulang OTP"}
          </button>
        ) : null}
      </div>
    </form>
  );
}
