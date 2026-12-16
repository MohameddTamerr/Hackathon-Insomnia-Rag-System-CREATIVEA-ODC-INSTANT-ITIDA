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
    <html lang="en" className="dark">
      <head>
        {/* Fonts are self-hosted: see design-fonts.css */}
        {/* Anti-FOUC Zero Flash Theme Initialization Script */}
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {

                try {
                  var t = localStorage.getItem('somnus_theme');
                  if (t === 'light') {
                    document.documentElement.classList.remove('dark');
                    document.documentElement.classList.add('light');
                    if (document.body) document.body.classList.add('light-theme');
                  } else {
                    document.documentElement.classList.add('dark');
                    document.documentElement.classList.remove('light');
                    if (document.body) document.body.classList.remove('light-theme');
                  }
                } catch(e) {}
              })();
            `,
          }}
        />
      </head>
      <body className="bg-[#0d1021] text-slate-100 min-h-screen antialiased">
        {children}
      </body>
    </html>
  );
}
