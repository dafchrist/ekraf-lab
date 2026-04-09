import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Ekraf Lab Bootcamp",
  description: "Portal materi, absensi, dan penilaian peserta",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
