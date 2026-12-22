import type { Metadata } from "next";
import "./globals.css";
import "./design.css";
import "./legacy.css";

export const metadata: Metadata = {
  title: "Somnus — Insomnia Assistant",
  description: "AI-powered insomnia assistant with evidence-based clinical guidelines for better sleep health",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark" data-tone="flip">
      <head>
        {/* Fonts are self-hosted: see design-fonts.css */}
        {/* Anti-FOUC Zero Flash Theme Initialization Script */}
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                // One theme switch: data-tone drives the design tokens, the legacy
                // light-theme class drives the remaining navy components.
                try {
                  var t = localStorage.getItem('somnus_theme') === 'light' ? 'light' : 'dark';
                  var root = document.documentElement;
                  root.dataset.tone = t === 'dark' ? 'flip' : 'paper';
                  root.classList.toggle('dark', t === 'dark');
                  root.classList.toggle('light', t === 'light');
                  if (document.body) document.body.classList.toggle('light-theme', t === 'light');
                } catch(e) {}
              })();
            `,
          }}
        />
      </head>
      <body className="min-h-screen antialiased">
        {children}
      </body>
    </html>
  );
}
