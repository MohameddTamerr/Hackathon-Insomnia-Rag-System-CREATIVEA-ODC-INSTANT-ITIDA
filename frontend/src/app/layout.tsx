import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Somnus — Clinical Decision Support System",
  description: "Evidence-Grounded Insomnia & Sleep Disorders Clinical Decision Support System (VA/DoD 2025 & AASM Guidelines)",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600&display=swap" rel="stylesheet" />
      </head>
      <body className="bg-[#080c14] text-slate-100 min-h-screen antialiased">
        {children}
      </body>
    </html>
  );
}
