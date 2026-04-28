/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        earth: {
          50:  '#fdf8f0',
          100: '#faefd9',
          200: '#f3d9a8',
          300: '#e8bc6e',
          400: '#dc9a38',
          500: '#c97f20',
          600: '#a96218',
          700: '#8a4b17',
          800: '#723d19',
          900: '#5f3318',
        },
        leaf: {
          50:  '#f0faf2',
          100: '#d9f2de',
          200: '#b3e4be',
          300: '#7dce94',
          400: '#47b269',
          500: '#279649',
          600: '#1b7a3a',
          700: '#186130',
          800: '#164e29',
          900: '#134022',
        },
        sky: {
          50:  '#f0f9ff',
          100: '#dff1fc',
          200: '#b8e4f9',
          300: '#79cef5',
          400: '#34b4ed',
          500: '#0d9bdb',
          600: '#0279b9',
          700: '#036096',
          800: '#07517c',
          900: '#0c4368',
        }
      },
      fontFamily: {
        display: ['Georgia', 'serif'],
        body: ['system-ui', 'sans-serif'],
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-in-out',
        'slide-up': 'slideUp 0.4s ease-out',
        'pulse-soft': 'pulseSoft 2s ease-in-out infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(20px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        pulseSoft: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.7' },
        }
      }
    },
  },
  plugins: [],
}
