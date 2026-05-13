/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: '#211F54',
        /** Theme primary (e.g. Sign in button) */
        themePrimary: '#7C3AED',
        /** Login / sign-in accent (button, links) */
        accent: '#1A53E0',
        secondary: '#5D5A88',
        'text-secondary': '#8D8BA7',
        'text-gray': '#686777',
        rectangle: '#F9F9FF',
        /** Page/content area background – match Figma frame fill (e.g. #F5F5F5) */
        'page-bg': '#F5F5F5',
        border: '#D4D2E3',
        white: '#FFFFFF',
      },
      fontFamily: {
        sans: ['DM Sans', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        'sidebar-tab': '45px',
        'card': '22px',
      },
      boxShadow: {
        'card': '0 4px 6px -1px rgba(33, 31, 84, 0.06), 0 2px 4px -2px rgba(33, 31, 84, 0.04)',
        'header': '0 1px 3px 0 rgba(33, 31, 84, 0.08)',
      },
      screens: {
        '3xl': '1440px',
      },
    },
  },
  plugins: [],
}
