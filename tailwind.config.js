/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        cairo: ['"IBM Plex Sans Arabic"', 'Cairo', 'system-ui', 'sans-serif'],
        plex: ['"IBM Plex Sans Arabic"', 'Cairo', 'system-ui', 'sans-serif'],
      },
      colors: {
        walnut: {
          50: '#f7f3f0',
          100: '#ece1da',
          200: '#d8bfb0',
          300: '#bf957f',
          400: '#a06e54',
          500: '#85533c',
          600: '#6b402e',
          700: '#543125',
          800: '#3E2723',
          900: '#2b1a17',
          950: '#1b0f0d',
        },
        cream: {
          50: '#fffefb',
          100: '#F8F6F2',
          200: '#F1ECE4',
          300: '#E5DFD5',
        },
        gold: {
          200: '#EBD9AE',
          300: '#e6c96b',
          400: '#D4AF37',
          500: '#C6A45E',
          600: '#8f731f',
        },
        bronze: {
          300: '#B99B76',
          400: '#A98C66',
          500: '#9A7B56',
          600: '#7E6444',
        },
        wood: {
          400: '#7A5C48',
          500: '#5C4033',
          600: '#4A3328',
          700: '#3E2A20',
        },
        royal: {
          950: '#1C1B1A',
        },
        slate: {
          dark: '#4A463F',
          mid: '#6E6A63',
          light: '#ECE8E0',
        },
        wagreen: {
          50: '#eefaf2',
          100: '#d5f4e0',
          500: '#22b45e',
          600: '#1a9a4e',
          700: '#157d40',
        },
      },
      boxShadow: {
        soft: '0 1px 3px rgba(28, 27, 26, 0.05), 0 4px 12px -6px rgba(28, 27, 26, 0.06)',
        lift: '0 8px 28px -10px rgba(28, 27, 26, 0.14)',
      },
      borderRadius: {
        xl2: '1.25rem',
      },
    },
  },
  plugins: [],
};
