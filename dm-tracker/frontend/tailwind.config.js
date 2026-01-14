/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#e6f0ff',
          100: '#cce0ff',
          200: '#99c2ff',
          300: '#66a3ff',
          400: '#3385ff',
          500: '#0047AB',
          600: '#003d8f',
          700: '#003373',
          800: '#002957',
          900: '#001f3b',
        },
      },
    },
  },
  plugins: [],
}
