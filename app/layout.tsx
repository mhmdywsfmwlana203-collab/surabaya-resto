import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Surabaya Resto - Cita Rasa Nusantara",
  description: "Pesan online menu Surabaya Resto",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}