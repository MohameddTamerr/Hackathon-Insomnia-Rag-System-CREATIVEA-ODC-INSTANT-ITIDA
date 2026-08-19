/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: ["class"],
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "#13161f",
        sidebar: {
          rail: "#0f1118",
          list: "#181b24",
          item: "#202430",
          hover: "#282d3c",
        },
        chat: {
          bg: "#161922",
          card: "#1e222d",
          user: "#232836",
          input: "#222634",
          border: "#2e3446",
        },
        brand: {
          50: "#e6fff7",
          100: "#b3ffe4",
          200: "#80ffd1",
          300: "#4dffbd",
          400: "#1affaa",
          500: "#00d29e", // Somnus Primary Emerald
          600: "#00b386",
          700: "#008f6b",
          teal: "#00d29e",
          emerald: "#10b981",
        },
      },

      fontFamily: {
        sans: ["Inter", "system-ui", "-apple-system", "BlinkMacSystemFont", "Segoe UI", "Roboto", "sans-serif"],
        mono: ["JetBrains Mono", "Fira Code", "monospace"],
      },
      animation: {
        'pulse-subtle': 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'glow': 'glow 2s ease-in-out infinite alternate',
      },
      keyframes: {
        glow: {
          '0%': { boxShadow: '0 0 5px rgba(0, 210, 158, 0.2), 0 0 10px rgba(0, 210, 158, 0.1)' },
          '100%': { boxShadow: '0 0 15px rgba(0, 210, 158, 0.5), 0 0 25px rgba(0, 210, 158, 0.2)' },
        }
      }
    },
  },
  plugins: [],
}
