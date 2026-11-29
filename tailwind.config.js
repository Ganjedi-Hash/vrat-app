/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        saffron: {
          50: '#FFF7ED',
          100: '#FFEDD5',
          200: '#FED7AA',
          500: '#E06D1F',
          600: '#C85A17',
          700: '#A3430E',
          800: '#7C2D12'
        },
        ivory: {
          50: '#FDF8F2',
          100: '#F7EFE4',
          200: '#EFE3D4'
        }
      },
      fontFamily: {
        hindi: ['"Noto Sans Devanagari"', 'system-ui', '-apple-system', 'sans-serif']
      }
    }
  },
  plugins: []
};
