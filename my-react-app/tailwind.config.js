/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        gold: '#C9A84C',
        bark: '#2C1810',
        cream: '#FAF6EE',
      },
      fontFamily: {
        body: ['Jost', 'sans-serif'],
      },
      boxShadow: {
        'gold-lg': '0 20px 45px rgba(201, 168, 76, 0.35)',
      },
    },
  },
  plugins: [],
};
