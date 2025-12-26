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
        primary: {
          DEFAULT: "#0f172a", // Deep Navy
          light: "#1e293b",
          dark: "#020617",
        },
        secondary: {
          DEFAULT: "#f1f5f9", // Platinum/Light Gray
          dark: "#e2e8f0",
        },
        accent: {
          DEFAULT: "#ea580c", // Burnt Orange
          hover: "#c2410c",
        },
        gold: {
          DEFAULT: "#ca8a04", // Metallic Gold
          light: "#eab308",
        },
      },
      fontFamily: {
        sans: ['var(--font-inter)', 'system-ui', 'sans-serif'],
        heading: ['var(--font-montserrat)', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
export default config;
