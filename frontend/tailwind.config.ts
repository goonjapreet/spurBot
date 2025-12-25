import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        'spur-indigo': '#4f46e5',
        'spur-navy': '#111d3b',
      },
      boxShadow: {
        'card-xl': '0 30px 80px rgba(15,23,42,0.2)',
      },
    },
  },
  plugins: [],
};

export default config;
