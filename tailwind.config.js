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
          dark: '#06101f',
          card: '#0a1628',
          primary: '#090d16', /* Crisp black from media wordmark & headphone silhouette */
          primaryHover: '#1e293b',
          text: '#f8fafc',
          muted: '#94a3b8',
          border: '#e2e8f0',
          accent: '#0284c7', /* Sky azure blue matching the new SHINY media logo */
          sky: '#0ea5e9',
          skyLight: '#38bdf8',
          skyDark: '#0369a1',
          yellow: '#facc15', /* Bright SHINY yellow */
          yellowDark: '#eab308'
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
