import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        ink: "#0b0b0b",
        "neo-green": "#26ff7a",
        "neo-yellow": "#ffe600",
        "neo-white": "#f6f6f0",
        "neo-red": "#ff445e",
        "neo-blue": "#35a7ff",
        panel: "#101010",
        steel: "#1a1a1a"
      },
      boxShadow: {
        neo: "6px 6px 0 #000",
        "neo-lg": "10px 10px 0 rgba(0,0,0,0.6)"
      },
      fontFamily: {
        display: ["var(--font-display)", "Bebas Neue", "sans-serif"],
        body: ["var(--font-body)", "Space Grotesk", "sans-serif"]
      },
      keyframes: {
        float: {
          "0%,100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-6px)" }
        },
        reveal: {
          "0%": { opacity: "0", transform: "translateY(14px)" },
          "100%": { opacity: "1", transform: "translateY(0)" }
        }
      },
      animation: {
        float: "float 3s ease-in-out infinite",
        reveal: "reveal 0.8s ease forwards"
      }
    }
  },
  plugins: []
};

export default config;
