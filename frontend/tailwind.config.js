/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        primary: "#6366f1",
        card: "#1e293b",
        border: "#334155"
      }
    },
  },
  plugins: [
    require('@tailwindcss/typography'),
  ],
};