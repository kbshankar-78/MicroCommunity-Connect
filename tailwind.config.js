/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        cream: '#f8f5e9',
        sage: '#9dc08b',
        forest: '#3a7d44',
        terracotta: '#df6d14',
        'forest-dark': '#285930',
        'cream-dark': '#efeadd'
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        display: ['"Fraunces"', 'Georgia', 'serif']
      }
    }
  },
  plugins: []
};
