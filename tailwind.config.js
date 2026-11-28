/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#f1f8ee',
          100: '#dcedd3',
          200: '#bbdbab',
          300: '#8fc378',
          400: '#5fa34d',
          500: '#3f8631',
          600: '#2f6a25',
          700: '#27541f',
          800: '#22431c',
          900: '#1d3819',
        },
        earth: {
          50: '#faf6f0',
          100: '#f1e7d6',
          200: '#e4cfb0',
          300: '#d2b083',
          400: '#bd8f5c',
          500: '#a87444',
          600: '#8c5b39',
          700: '#714731',
          800: '#5d3a2b',
          900: '#4d3024',
        },
      },
      fontFamily: {
        sans: ['"Inter"', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
