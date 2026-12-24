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
          primary: '#0f172a', /* Midnight navy/slate from SHINY MÉDIA wordmark */
          primaryHover: '#1e293b',
          text: '#f8fafc',
          muted: '#a1a1aa',
          border: '#e2e8f0',
          accent: '#b4810e', /* Radiant gold-bronze matching the SM sun logo */
          gold: '#d4af37',
          goldLight: '#fdf8e8',
          goldDark: '#8e6307'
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
