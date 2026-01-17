/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
    "./*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        "primary": "#2e6e76",
        "accent": "#d4a76a",
        "background-light": "#f7f7f7",
        "background-dark": "#0f0f0f",
        "surface-dark": "#1a1a1a",
        "panel-dark": "#2c3d3f",
        "accent-gold": "#d4a76a"
      },
      fontFamily: {
        "display": ["Epilogue", "sans-serif"],
        "body": ["Manrope", "sans-serif"]
      }
    },
  },
  plugins: [
    require('@tailwindcss/forms'),
    require('@tailwindcss/container-queries'),
  ],
}
