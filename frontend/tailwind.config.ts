import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        brand: { 50: "#F1F5F9", 100: "#E2E8F0", 200: "#CBD5E1", 300: "#94A3B8", 400: "#475569", 500: "#1E293B", 600: "#0F172A", 700: "#0B1222", 800: "#070C18", 900: "#040810" },
        accent: { 50: "#EEF4FF", 100: "#DCE7FF", 200: "#B9CFFF", 300: "#8FB1FA", 400: "#5E8BF0", 500: "#2563EB", 600: "#1E4FC7", 700: "#1A3FA3", 800: "#15327F", 900: "#10265F" },
        silver: "#CBD5E1", snow: "#F8FAFC",
      },
      fontFamily: { sans: ["var(--font-inter)", "Inter", "Arial", "sans-serif"], heading: ["var(--font-jakarta)", "Plus Jakarta Sans", "var(--font-inter)", "Inter", "Arial", "sans-serif"] },
      boxShadow: { card: "0 4px 16px rgba(15,23,42,0.08)" },
    },
  },
  plugins: [],
};

export default config;
