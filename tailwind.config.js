/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ivory: {
          bg: '#e5e8ce',
          surface: '#f2f4e3',
          elevated: '#fafbf3',
          border: '#cfd4b4',
          wash: '#dce1c4',
        },
        sage: {
          DEFAULT: '#789575',
          light: '#9bb398',
          muted: '#668263',
          dark: '#485f46',
          deep: '#2d3d2b',
        },
        status: {
          ok: '#4a7c59',
          warn: '#b58438',
          alert: '#b45f48',
          info: '#5a7d8c',
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
        serif: ['"Source Serif 4"', 'Georgia', 'serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      boxShadow: {
        card: '0 1px 3px rgba(45, 61, 43, 0.06), 0 4px 14px rgba(120, 149, 117, 0.08)',
        elevated: '0 8px 28px rgba(45, 61, 43, 0.12)',
      },
    },
  },
  plugins: [],
}
