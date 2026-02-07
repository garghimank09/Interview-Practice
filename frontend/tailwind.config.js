/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        glass: {
          light: "rgba(255,255,255,0.12)",
          border: "rgba(255,255,255,0.2)",
          dark: "rgba(0,0,0,0.08)",
        },
        brand: {
          primary: "#4f46e5",
          secondary: "#0891b2",
          accent: "#7c3aed",
          surface: "#1e1b4b",
          muted: "#64748b",
        },
        /* Professional theme – one source of truth */
        theme: {
          page: "#eef2ff",
          "page-alt": "#e0e7ff",
          surface: "#f5f7ff",
          "surface-elevated": "#ffffff",
          nav: "rgba(241,245,255,0.92)",
          "auth-panel": "#1e3a5f",
          "auth-form": "#f8fafc",
        },
      },
      fontFamily: {
        sans: ["Satoshi", "system-ui", "sans-serif"],
      },
      animation: {
        "float": "float 6s ease-in-out infinite",
        "shimmer": "shimmer 2s ease-in-out infinite",
        "glow": "glow 2s ease-in-out infinite alternate",
      },
      keyframes: {
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-10px)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        glow: {
          "0%": { boxShadow: "0 0 20px rgba(99, 102, 241, 0.3)" },
          "100%": { boxShadow: "0 0 30px rgba(99, 102, 241, 0.5)" },
        },
      },
      backdropBlur: {
        xs: "2px",
      },
      boxShadow: {
        glass: "0 8px 32px 0 rgba(31, 38, 135, 0.15)",
        "glass-lg": "0 8px 32px 0 rgba(31, 38, 135, 0.2)",
        "3d": "0 25px 50px -12px rgba(0, 0, 0, 0.15)",
        "3d-hover": "0 30px 60px -15px rgba(99, 102, 241, 0.25)",
      },
    },
  },
  plugins: [],
};
