/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{vue,js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        admin: {
          primary: '#0f766e',
          primaryHover: '#115e59',
          secondary: '#64748b',
          accent: '#0f766e',
          success: '#15803d',
          warning: '#a16207',
          danger: '#b91c1c',
          surface: '#f8fafc',
          surfaceHover: '#f1f5f9',
        },
        success: '#15803d',
        warning: '#a16207',
        danger: '#b91c1c',
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      boxShadow: {
        'admin': '0 1px 2px rgb(15 23 42 / 5%), 0 8px 24px rgb(15 23 42 / 3%)',
        'admin-hover': '0 8px 24px rgb(15 23 42 / 6%)',
      },
    },
  },
  plugins: [],
}
