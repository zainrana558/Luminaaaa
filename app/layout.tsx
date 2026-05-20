import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Lumina - Premium Streaming",
  description: "Watch your favorite movies and TV shows",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}