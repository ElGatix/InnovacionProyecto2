/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        gray: {
          50: '#F5F5F5',
          100: '#FAFAFA',
          200: '#E0E0E0',
          300: '#D4D4D4',
          400: '#8B8B8B',
          500: '#6B6B6B',
          600: '#4A4A4A',
          700: '#2C2C2C',
        }
      }
    },
  },
  plugins: [],
}