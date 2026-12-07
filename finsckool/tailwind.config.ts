import type { Config } from 'tailwindcss';

// Finsckool product design system. White and neutral surfaces, charcoal type, yellow reserved for
// primary actions, active indicators, selection and progress. Radii stay between 4 and 10px.
const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}', './features/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: { DEFAULT: '#FBBD0D', 50: '#FFFBEA', 100: '#FEF3C7', 200: '#FDE68A', 600: '#D99E00', 700: '#8A6400' },
        ink: { DEFAULT: '#2D2D2E', 900: '#171717', 800: '#1F1F20', 700: '#3F3F46', 500: '#64748B', 400: '#94A3B8', 300: '#CBD5E1' },
        surface: { DEFAULT: '#F7F8FA', 2: '#F1F3F5' },
        line: { DEFAULT: '#E5E7EB', strong: '#D4D7DD' },
        success: { DEFAULT: '#16A34A', soft: '#F0FDF4' },
        warning: { DEFAULT: '#D97706', soft: '#FFFBEB' },
        danger: { DEFAULT: '#DC2626', soft: '#FEF2F2' },
        review: { DEFAULT: '#6D28D9', soft: '#F5F3FF' },
        info: { DEFAULT: '#2563EB', soft: '#EFF6FF' },
      },
      fontFamily: {
        sans: ['"Inter Variable"', 'Inter', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
        display: ['"Inter Variable"', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Consolas', 'monospace'],
      },
      boxShadow: {
        sm: '0 1px 1px rgba(23,23,23,0.03)',
        card: 'none',
        pop: '0 8px 24px -6px rgba(23,23,23,0.14), 0 1px 3px rgba(23,23,23,0.06)',
      },
      borderRadius: { sm: '4px', DEFAULT: '5px', md: '6px', lg: '8px', xl: '8px', '2xl': '10px', '3xl': '10px' },
      keyframes: {
        'fade-in': { from: { opacity: '0', transform: 'translateY(3px)' }, to: { opacity: '1', transform: 'none' } },
        'slide-in': { from: { transform: 'translateX(16px)', opacity: '0' }, to: { transform: 'none', opacity: '1' } },
      },
      animation: { 'fade-in': 'fade-in 140ms ease-out', 'slide-in': 'slide-in 160ms ease-out' },
    },
  },
  plugins: [],
};
export default config;
