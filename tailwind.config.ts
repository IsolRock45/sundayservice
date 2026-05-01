import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: [
          "Inter",
          "ui-sans-serif",
          "system-ui",
          "-apple-system",
          "Segoe UI",
          "Roboto",
          "sans-serif",
        ],
      },
      colors: {
        ink: {
          DEFAULT: "#0f1410",
          soft: "#1d231f",
          muted: "#5b655e",
        },
        sand: {
          50: "#faf7f2",
          100: "#f1ece2",
          200: "#e3d9c4",
        },
        forest: {
          500: "#2f6b3a",
          600: "#235329",
          700: "#1a3f1f",
        },
      },
      borderRadius: {
        xl: "0.75rem",
        "2xl": "1rem",
      },
      boxShadow: {
        soft: "0 1px 2px rgba(15,20,16,0.04), 0 8px 24px rgba(15,20,16,0.06)",
      },
    },
  },
  plugins: [],
};

export default config;
