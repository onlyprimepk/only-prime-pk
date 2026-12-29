import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./hooks/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        void: "var(--bg-void)",
        canvas: "var(--bg-canvas)",
        surface: {
          DEFAULT: "var(--bg-glass)",
          strong: "var(--bg-glass-strong)",
          hover: "var(--bg-glass-hover)",
        },
        brand: {
          blue: "var(--accent-blue)",
          violet: "var(--accent-violet)",
          cyan: "var(--accent-cyan)",
          pink: "var(--accent-pink)",
          gold: "var(--accent-gold)",
          emerald: "var(--accent-emerald)",
        },
        ink: {
          DEFAULT: "var(--text-primary)",
          muted: "var(--text-secondary)",
          subtle: "var(--text-muted)",
        },
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        display: ["var(--font-jakarta)", "var(--font-inter)", "system-ui", "sans-serif"],
      },
      boxShadow: {
        glass: "0 16px 48px -12px rgba(2, 6, 23, 0.72), inset 0 1px 0 0 rgba(255, 255, 255, 0.12)",
        "glow-blue": "0 0 32px -4px rgba(59, 130, 246, 0.55)",
        "glow-violet": "0 0 36px -4px rgba(139, 92, 246, 0.55)",
        "glow-cyan": "0 0 30px -4px rgba(34, 211, 238, 0.5)",
        "card-glow": "0 0 0 1px rgba(96, 165, 250, 0.25), 0 24px 60px -16px rgba(59, 130, 246, 0.25)",
      },
      borderRadius: {
        glass: "1.25rem",
      },
      animation: {
        "float-slow": "floatSlow 7s ease-in-out infinite",
        "pulse-glow": "pulseGlow 5s ease-in-out infinite",
        "spin-slow": "spin 18s linear infinite",
      },
      keyframes: {
        floatSlow: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-10px)" },
        },
        pulseGlow: {
          "0%, 100%": { opacity: "0.55" },
          "50%": { opacity: "0.95" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
