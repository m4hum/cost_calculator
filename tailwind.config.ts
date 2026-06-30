import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        qm: {
          ink: "#1e293b", // slate-800, primary text
          mist: "#f4f6f8", // cool page background
          line: "#e2e8f0", // slate-200 borders
          accent: "#0f766e", // teal-700 primary
          warn: "#b45309",
          ok: "#15803d",
          soft: "#e2efec", // soft teal tint for active surfaces
          clay: "#9a5b44",
        },
      },
      fontFamily: {
        sans: ["var(--font-sans)", "Inter", "Segoe UI Variable", "Segoe UI", "Roboto", "Helvetica", "Arial", "sans-serif"],
        // Serif display face for headings.
        display: ["var(--font-display)", "Georgia", "Cambria", "Times New Roman", "serif"],
        mono: ["var(--font-mono)", "SFMono-Regular", "Consolas", "Liberation Mono", "monospace"],
        // Monospace face used for worked calculations.
        calc: ["var(--font-mono)", "SFMono-Regular", "Consolas", "Liberation Mono", "monospace"],
      },
    },
  },
  plugins: [],
};

export default config;
