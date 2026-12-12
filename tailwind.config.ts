import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    container: {
      center: true,
      padding: "1.5rem",
      screens: { "2xl": "1200px" },
    },
    extend: {
      colors: {
        cream: "#FBEFDD",
        forest: { DEFAULT: "#2F5A1E", deep: "#1F3F14" },
        sunset: { DEFAULT: "#F4A261", peach: "#F9B8A0" },
        clay: "#B5562B",
        maroon: "#6B2E1B",
        wood: "#D9A464",
        gold: "#F2B705",
        olive: "#5B6648",
        ink: "#2B2B2B",
      },
      fontFamily: {
        display: ["var(--font-display)", "Noto Serif Gujarati", "serif"],
        body: ["var(--font-body)", "Noto Sans Gujarati", "monospace"],
        ui: ["var(--font-ui)", "Noto Sans Gujarati", "sans-serif"],
      },
      borderRadius: { card: "28px", hero: "48px" },
    },
  },
  plugins: [],
};
export default config;
