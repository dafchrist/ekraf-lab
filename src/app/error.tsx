"use client";

type ErrorProps = {
  error: Error & { digest?: string };
  reset: () => void;
};

export default function GlobalError({ error, reset }: ErrorProps) {
  return (
    <main style={{ padding: 24 }}>
      <h2>Terjadi kesalahan aplikasi</h2>
      <p style={{ marginTop: 8 }}>{error.message}</p>
      <button
        onClick={reset}
        style={{ marginTop: 12, padding: "8px 12px", cursor: "pointer" }}
      >
        Coba lagi
      </button>
    </main>
  );
}
