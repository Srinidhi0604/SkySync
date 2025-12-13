/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./services/frontend/index.html",
    "./services/frontend/dist/index.html",
    "./services/frontend/src/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          black: "#1A1A1A",
          gray: "#F5F5F5",
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', "Inter", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};


