import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        durable: {
          bg: "#050816",
          surface: "#0b1326",
          panel: "#172033",
          primary: "#3b82f6",
          cognition: "#8b5cf6",
          success: "#34d399",
          warning: "#fbbf24",
          danger: "#fb7185",
        },
      },
      boxShadow: {
        glass: "0 24px 80px rgba(0,0,0,0.35)",
      },
      borderRadius: {
        glass: "28px",
      },
    },
  },
  plugins: [require("@tailwindcss/typography")],
};
export default config;
