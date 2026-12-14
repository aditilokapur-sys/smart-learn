/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        pastel: {
          cream: '#FFFBF2',
          pink: '#FDE2E4',
          lavender: '#EAE4F7',
          blue: '#DFF1FF',
          mint: '#DCF5EC',
          peach: '#FFE7D6',
          butter: '#FFF4CC',
          ink: '#3A3242',
          muted: '#6A6075',
        },
      },
      fontFamily: {
        rounded: ['"Nunito"', '"Quicksand"', '"Segoe UI"', 'sans-serif'],
        dyslexia: ['"Verdana"', '"Comic Sans MS"', 'sans-serif'],
      },
      borderRadius: {
        '3xl': '1.85rem',
        '4xl': '2.35rem',
      },
      boxShadow: {
        calm: '0 12px 36px rgba(178, 128, 102, 0.09)',
        soft: '0 6px 20px rgba(178, 128, 102, 0.07)',
      },
    },
  },
  plugins: [],
};
