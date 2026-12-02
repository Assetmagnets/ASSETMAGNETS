/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        heading: ['Manrope', 'system-ui', '-apple-system', 'sans-serif'],
      },
      colors: {
        brand: {
          50: '#FDF5ED',
          100: '#FAE8D6',
          200: '#F0C99F',
          300: '#E5AC73',
          400: '#D98F4B',
          500: '#D98F4B',
          600: '#A85D27',
          700: '#944E20',
          800: '#87471F',
          900: '#5E2F13',
          DEFAULT: '#D98F4B',
        },
        primary: {
          50: '#FDF5ED',
          100: '#FAE8D6',
          200: '#F0C99F',
          300: '#E5AC73',
          400: '#D98F4B',
          500: '#D98F4B',
          600: '#A85D27',
          700: '#944E20',
          800: '#87471F',
          900: '#5E2F13',
          DEFAULT: '#D98F4B',
        },
        charcoal: {
          DEFAULT: '#252525',
          dark: '#1D1D1D',
          heading: '#252525',
          surface: '#303030',
        },
        warm: {
          bg: '#FFFFFF',
          white: '#FFFFFF',
          card: '#FFFFFF',
          border: '#EEEAE4',
          sand: '#F7F5F2',
          divider: '#E5E0D8',
        },
        slateText: {
          DEFAULT: '#6B7280',
          body: '#555555',
        },
        functional: {
          success: '#16845B',
          warning: '#B7791F',
          error: '#C0392B',
          info: '#2866A5',
        }
      },
      backgroundImage: {
        'brand-gradient': 'linear-gradient(135deg, #D98F4B 0%, #A85D27 100%)',
        'dark-gradient': 'linear-gradient(180deg, #303030 0%, #1D1D1D 100%)',
        'warm-gradient': 'linear-gradient(135deg, #FDF5ED 0%, #F0C99F 100%)',
      },
      boxShadow: {
        'brand-sm': '0 2px 8px rgba(217, 143, 75, 0.15)',
        'brand-md': '0 6px 20px rgba(217, 143, 75, 0.22)',
        'brand-lg': '0 12px 30px rgba(217, 143, 75, 0.28)',
        'soft': '0 4px 20px -2px rgba(37, 37, 37, 0.05)',
        'card': '0 1px 3px rgba(0, 0, 0, 0.04), 0 10px 24px -4px rgba(0, 0, 0, 0.04)',
      }
    },
  },
  plugins: [],
}
