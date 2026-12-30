import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        // Exact Zuppo tokens extracted from zuppo.webflow.io
        greenz: "#1d4a36",
        deepgreen: "#153728",
        forestgreen: "#255d44",
        limez: "#b3f426",
        cream: "#faf4df",
        warmcream: "#f5eed6",
        vermillion: "#e4572c",
        darkbrown: "#482825",
        // User-requested crimson red
        crimson: "#972828",
        // Supporting solid neutrals
        slateink: "#4a554e",
        stroke: "#c9c1a7",
      },
      fontFamily: {
        display: ["var(--font-display)", "var(--font-bengali)", "sans-serif"],
        sans: ["var(--font-body)", "var(--font-bengali)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "SFMono-Regular", "monospace"],
      },
    },
  },
  plugins: [],
};

export default config;
