/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        fairway: {
          50: "#f5fbef",
          100: "#e8f6d8",
          500: "#74b93f",
          600: "#5f9b33",
          700: "#4b7b2c",
        },
        ink: "#111827",
      },
      boxShadow: {
        soft: "0 16px 40px rgba(17, 24, 39, 0.10)",
      },
    },
  },
  plugins: [],
};
