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
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600&display=swap"
          rel="stylesheet"
        />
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
