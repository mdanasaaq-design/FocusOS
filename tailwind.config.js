/** @type {import('tailwindcss').Config} */
const color = (token) => `rgb(var(--focusos-${token}) / <alpha-value>)`;

export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: {
          950: color("ink-950"),
          900: color("ink-900"),
          800: color("ink-800"),
          700: color("ink-700"),
          600: color("ink-600"),
          500: color("ink-500"),
        },
        parchment: {
          100: color("parchment-100"),
          200: color("parchment-200"),
          300: color("parchment-300"),
        },
        brass: {
          400: color("brass-400"),
          500: color("brass-500"),
          600: color("brass-600"),
        },
        teal: {
          400: color("teal-400"),
          500: color("teal-500"),
          600: color("teal-600"),
        },
        clay: {
          400: color("clay-400"),
          500: color("clay-500"),
          600: color("clay-600"),
        },
      },
      fontFamily: {
        display: ["'Source Serif 4'", "Georgia", "serif"],
        body: ["'Inter'", "system-ui", "sans-serif"],
      },
      spacing: {
        "focusos-1": "var(--focusos-space-1)",
        "focusos-2": "var(--focusos-space-2)",
        "focusos-3": "var(--focusos-space-3)",
        "focusos-4": "var(--focusos-space-4)",
        "focusos-5": "var(--focusos-space-5)",
        "focusos-6": "var(--focusos-space-6)",
        "focusos-8": "var(--focusos-space-8)",
        "focusos-10": "var(--focusos-space-10)",
        "focusos-12": "var(--focusos-space-12)",
      },
      borderRadius: {
        control: "var(--focusos-radius-control)",
        card: "var(--focusos-radius-card)",
        panel: "var(--focusos-radius-panel)",
        pill: "var(--focusos-radius-pill)",
      },
      boxShadow: {
        card: "var(--focusos-shadow-card)",
        overlay: "var(--focusos-shadow-overlay)",
      },
      screens: {
        sm: "640px",
        md: "768px",
        lg: "1024px",
        xl: "1280px",
      },
    },
  },
  plugins: [],
};
