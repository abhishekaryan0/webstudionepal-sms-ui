import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
        navy: {
          950: "#070D18",
          900: "#0B132B",
          850: "#0F1A3A",
          800: "#1C2541",
          700: "#273459",
          600: "#3A4B75",
        },
        telecom: {
          blue: "#1D4ED8",
          sky: "#0284C7",
          cyan: "#06B6D4",
          teal: "#0D9488",
        },
      },
      fontFamily: {
        sans: ["var(--font-geist-sans)", "Inter", "system-ui", "sans-serif"],
        mono: ["var(--font-geist-mono)", "Menlo", "Consolas", "monospace"],
      },
    },
  },
  plugins: [],
};
export default config;
