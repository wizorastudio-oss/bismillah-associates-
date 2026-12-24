import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      colors: {
        ivory: "#F7F3EA",
        porcelain: "#FBFAF6",
        charcoal: "#161616",
        ink: "#0B1F33",
        navy: "#10253C",
        gold: "#B99252",
        "gold-soft": "#D5BE8A",
        mist: "#E7E1D5"
      },
      boxShadow: {
        premium: "0 22px 55px rgba(11, 31, 51, 0.10)",
        subtle: "0 10px 30px rgba(11, 31, 51, 0.08)"
      },
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "Segoe UI", "Arial", "sans-serif"],
        display: ["Georgia", "Times New Roman", "serif"]
      }
    }
  },
  plugins: []
};

export default config;
