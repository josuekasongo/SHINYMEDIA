/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          dark: '#000000',
          card: '#0a0a0a',
          primary: '#0f172a', /* Dark slate for primary news feel */
          primaryHover: '#334155',
          text: '#f8fafc',
          muted: '#a1a1aa',
          border: '#e2e8f0',
          accent: '#b91c1c' /* Deep red accent common in news */
        },
        light: {
          bg: '#ffffff',
          card: '#f8fafc',
          text: '#0f172a',
          muted: '#475569',
          border: '#e2e8f0'
        }
      },
      fontFamily: {
        outfit: ['Outfit', 'sans-serif'],
        serif: ['Playfair Display', 'serif'],
        sans: ['Inter', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
