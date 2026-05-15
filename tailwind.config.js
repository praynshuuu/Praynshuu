/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        ink: {
          950: '#0a0a0b',
          900: '#0f1011',
          850: '#15161a',
          800: '#1a1b20',
          700: '#26272e',
          600: '#34353d',
          500: '#5a5b66',
          400: '#8b8c97',
          300: '#b4b5bf',
        },
        accent: {
          DEFAULT: '#6366f1',
          hover: '#7c7ff5',
          soft: 'rgba(99,102,241,0.12)',
        },
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(0,0,0,0.4), 0 0 0 1px rgba(255,255,255,0.04)',
      },
    },
  },
  plugins: [],
};
