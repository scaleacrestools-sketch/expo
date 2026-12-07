import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}', './features/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: { DEFAULT: '#FBBD0D', 50: '#FFFBEB', 100: '#FEF3C7', 200: '#FDE68A', 600: '#D99E00', 700: '#A87900' },
        ink: { DEFAULT: '#2D2D2E', 900: '#1C1C1D', 700: '#454547', 500: '#6B6B6F', 400: '#8E8E93', 300: '#B4B4B8' },
        surface: '#F7F8FA',
        line: '#E5E7EB',
        success: { DEFAULT: '#16A34A', soft: '#ECFDF3' },
        warning: { DEFAULT: '#F59E0B', soft: '#FFFAEB' },
        danger: { DEFAULT: '#DC2626', soft: '#FEF2F2' },
        review: { DEFAULT: '#7C3AED', soft: '#F5F3FF' },
        info: { DEFAULT: '#2563EB', soft: '#EFF6FF' },
      },
      fontFamily: {
        sans: ['"Inter Variable"', 'Inter', 'system-ui', 'sans-serif'],
        display: ['"Manrope Variable"', 'Manrope', '"Inter Variable"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(16,24,40,0.04), 0 1px 3px rgba(16,24,40,0.06)',
        pop: '0 12px 32px -8px rgba(16,24,40,0.18), 0 2px 6px rgba(16,24,40,0.06)',
      },
      borderRadius: { xl: '12px', '2xl': '16px' },
      keyframes: {
        'fade-in': { from: { opacity: '0', transform: 'translateY(4px)' }, to: { opacity: '1', transform: 'none' } },
      },
      animation: { 'fade-in': 'fade-in 180ms ease-out' },
    },
  },
  plugins: [],
};
export default config;
