/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#FAF5F0',
          100: '#F5EBE1',
          200: '#E8D5C4',
          300: '#D5B79F',
          400: '#A95512',
          500: '#8B4000', // Primary brand color
          600: '#773600', // Hover brand color
          700: '#632C00',
          800: '#4F2300',
          900: '#3B1A00',
          DEFAULT: '#8B4000',
        },
        surface: {
          primary: '#FFFFFF',
          secondary: '#F7F7F7',
          tertiary: '#F3F4F6',
          warm: '#FAF8F5',
          'warm-card': '#FAF6F0',
          'warm-border': '#EFE6DB',
        },
        ink: {
          primary: '#202124',
          secondary: '#6B7280',
          muted: '#9CA3AF',
        },
        border: {
          subtle: '#E5E7EB',
          light: '#F3F4F6',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
      boxShadow: {
        'warm-sm': '0 1px 3px 0 rgba(139, 64, 0, 0.04), 0 1px 2px -1px rgba(139, 64, 0, 0.04)',
        'warm-md': '0 4px 12px -2px rgba(139, 64, 0, 0.06), 0 2px 6px -2px rgba(0, 0, 0, 0.04)',
        'warm-lg': '0 10px 25px -5px rgba(139, 64, 0, 0.08), 0 8px 10px -6px rgba(0, 0, 0, 0.04)',
        'card': '0 1px 3px rgba(0,0,0,0.05), 0 1px 2px rgba(0,0,0,0.03)',
        'card-hover': '0 8px 24px rgba(139, 64, 0, 0.08), 0 2px 8px rgba(0,0,0,0.04)',
      }
    },
  },
  plugins: [],
};
