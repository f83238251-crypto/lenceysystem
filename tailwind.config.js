/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        'text-primary': '#242424',
        'text-secondary': '#737373',
        'dynamics-blue': '#005A9E',
        'dynamics-blue-dark': '#004578',
        'dynamics-blue-light': '#F0F8FF',
        'dynamics-bg': '#FFFFFF',
        'dynamics-border': '#E5E7EB',
        'dynamics-surface': '#F9F9F9',
      },
      fontFamily: {
        sans: ['Inter', 'Segoe UI', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'elevation-2': '0 1px 3px rgba(0, 0, 0, 0.1)',
        'elevation-4': '0 2px 8px rgba(0, 0, 0, 0.12)',
        'elevation-8': '0 4px 16px rgba(0, 0, 0, 0.15)',
      },
    },
  },
  plugins: [],
}
