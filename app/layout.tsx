import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Surabaya Resto - Cita Rasa Nusantara",
  description: "Pesan online menu Surabaya Resto",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Surabaya Resto",
  },
};

export const viewport: Viewport = {
  themeColor: "#0F7A3A",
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