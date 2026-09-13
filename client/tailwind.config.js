/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#eef2ff',
          100: '#e0e7ff',
          200: '#c7d2fe',
          300: '#a5b4fc',
          400: '#818cf8',
          500: '#6366f1', // Electric Indigo
          600: '#4f46e5',
          700: '#4338ca',
          800: '#3730a3',
          900: '#312e81',
          950: '#1e1b4b',
        },
        slate: {
          50: '#f8fafc',
          100: '#f1f5f9',
          200: '#e2e8f0',
          300: '#cbd5e1',
          400: '#94a3b8',
          500: '#64748b',
          600: '#475569',
          700: '#232a3b', // Crisp Obsidian Micro-borders
          750: '#1c2232', // Intermediate borders
          800: '#131722', // Deep Obsidian Card & Panel Surfaces
          850: '#0e121c', // Secondary Wells & Header Surfaces
          900: '#090c15', // Canvas & Input Fields
          950: '#05070d', // Deepest Obsidian Background Canvas
        },
        success: {
          DEFAULT: '#10b981',
          light: '#ecfdf5',
          dark: '#065f46',
        },
        warning: {
          DEFAULT: '#f59e0b',
          light: '#fffbeb',
          dark: '#92400e',
        },
        danger: {
          DEFAULT: '#f43f5e',
          light: '#fef2f2',
          dark: '#9f1239',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        'glow': '0 0 25px -4px rgba(99, 102, 241, 0.4), 0 0 10px -2px rgba(99, 102, 241, 0.2)',
        'glow-emerald': '0 0 25px -4px rgba(16, 185, 129, 0.35), 0 0 10px -2px rgba(16, 185, 129, 0.15)',
        'glow-sky': '0 0 25px -4px rgba(56, 189, 248, 0.35), 0 0 10px -2px rgba(56, 189, 248, 0.15)',
        'glow-amber': '0 0 25px -4px rgba(245, 158, 11, 0.35), 0 0 10px -2px rgba(245, 158, 11, 0.15)',
        'glow-rose': '0 0 25px -4px rgba(244, 63, 94, 0.35), 0 0 10px -2px rgba(244, 63, 94, 0.15)',
        'card-dark': '0 4px 20px -2px rgba(0, 0, 0, 0.6), inset 0 1px 0 0 rgba(255, 255, 255, 0.07)',
      },
    },
  },
  plugins: [],
}
