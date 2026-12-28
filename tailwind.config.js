/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        institutional: {
          50: '#f0f6fe',
          100: '#dde9fc',
          200: '#c3daf9',
          300: '#9ac4f5',
          400: '#6aa3ee',
          500: '#4581e5',
          600: '#2f65d8',
          700: '#254fc0',
          800: '#1b3c95',
          900: '#153075',
          950: '#0e1f4d',
        }
      }
    },
  },
  plugins: [],
}

