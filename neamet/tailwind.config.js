/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        cream: '#FAF7F2',
        sand: '#F2EAE0',
        blush: '#E8CFC8',
        rose: '#C9A29A',
        ink: '#1C1C1C',
        gold: '#B89B7A',
      },
      fontFamily: {
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['"DM Sans"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 8px 30px rgba(28,28,28,0.06)',
        lift: '0 16px 40px rgba(28,28,28,0.10)',
      },
    },
  },
  plugins: [],
}
