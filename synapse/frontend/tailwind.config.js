/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // Primary — Terracotta / Peach Fuzz
        brand: {
          50:  '#fef6f2',
          100: '#fde8de',
          200: '#fad0be',
          300: '#f5a887',   // accent
          400: '#ed8f6e',
          500: '#e07b5a',   // primary
          600: '#c9623f',
          700: '#a84e30',
          800: '#883e26',
          900: '#6e3120',
        },
        // Surfaces — warm parchment
        surface: {
          900: '#FDF6EF',   // bg
          800: '#FAF0E4',   // surface
          700: '#F5E6D5',   // slightly darker
          600: '#EDD9C4',   // input bg
          500: '#E2CCAE',   // borders
        },
        // Text
        ink: {
          DEFAULT: '#2E2018',
          muted:   '#7A6352',
          faint:   '#B0967E',
        },
        // Semantic
        reminder: {
          DEFAULT: '#5B8FA8',
          light:   '#8BB5CC',
          dark:    '#3D6F8A',
        },
        tag: {
          DEFAULT: '#A8C5A0',
          light:   '#C4D9BF',
          dark:    '#7EA876',
        },
        energy: {
          high:   '#ef4444',
          quick:  '#22c55e',
          deep:   '#3b82f6',
          low:    '#94a3b8',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      backgroundImage: {
        'gradient-brand':   'linear-gradient(135deg, #E07B5A 0%, #F5A887 100%)',
        'gradient-surface': 'linear-gradient(180deg, #FAF0E4 0%, #FDF6EF 100%)',
        'gradient-warm':    'linear-gradient(135deg, #F5A887 0%, #E07B5A 60%, #C9623F 100%)',
      },
      boxShadow: {
        'glow':    '0 4px 24px rgba(224, 123, 90, 0.25)',
        'glow-sm': '0 2px 12px rgba(224, 123, 90, 0.18)',
        'soft':    '0 2px 16px rgba(46, 32, 24, 0.08)',
        'card':    '0 1px 4px rgba(46, 32, 24, 0.06), 0 4px 16px rgba(46, 32, 24, 0.06)',
      },
      animation: {
        'fade-in':       'fadeIn 0.3s ease-out',
        'slide-up':      'slideUp 0.3s ease-out',
        'slide-in-right':'slideInRight 0.3s ease-out',
        'pulse-slow':    'pulse 3s ease-in-out infinite',
      },
      keyframes: {
        fadeIn:       { from: { opacity: 0 },                              to: { opacity: 1 } },
        slideUp:      { from: { opacity: 0, transform: 'translateY(12px)' }, to: { opacity: 1, transform: 'translateY(0)' } },
        slideInRight: { from: { opacity: 0, transform: 'translateX(20px)' }, to: { opacity: 1, transform: 'translateX(0)' } },
      },
    },
  },
  plugins: [],
};
