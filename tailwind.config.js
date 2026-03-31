/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          green:  '#0F6E56',
          blue:   '#185FA5',
          amber:  '#854F0B',
          purple: '#534AB7',
          red:    '#993C1D',
        },
        overdue: '#D85A30',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
