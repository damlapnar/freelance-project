import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "D’era House · Cakes & Catering",
  description: "Custom cakes, dessert catering and pastries from D’era House in Clifton, New Jersey.",
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
