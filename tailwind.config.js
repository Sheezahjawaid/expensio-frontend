/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Syne"', 'sans-serif'],
        body: ['"DM Sans"', 'sans-serif'],
      },
      colors: {
        ink: {
          950: '#0a0a0f',
          900: '#111118',
          800: '#1a1a26',
          700: '#252535',
          600: '#3a3a52',
        },
        lime: {
          400: '#c8f135',
          500: '#b5e020',
          600: '#9bc918',
        },
        coral: '#ff6b6b',
        sky: '#60b8ff',
      },
    },
  },
  plugins: [],
};
