/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['Nunito', 'ui-rounded', 'system-ui', 'sans-serif'],
      },
      colors: {
        page: 'var(--c-bg)',
        surface: 'var(--c-surface)',
        surface2: 'var(--c-surface2)',
        ink: 'var(--c-ink)',
        muted: 'var(--c-muted)',
        line: 'var(--c-line)',
        duolingo: '#58CC02',
        duolingoDark: '#46A302',
        brandOrange: '#FF9600',
        brandOrangeDark: '#CC7800',
        brandSky: '#1CB0F6',
        brandSkyDark: '#1899D6',
        brandPurple: '#CE82FF',
        brandPurpleDark: '#A55EEA',
        brandRed: '#FF4B4B',
        brandRedDark: '#EA2B2B',
        brandAmber: '#FF9600',
        amberDark: '#E07B00',
        brandTeal: '#14B8A6',
        duoScreen: '#131F24',
        duoScreenCard: '#202F36',
      },
      boxShadow: {
        chunky: '0 4px 0 0 rgba(0,0,0,0.12)',
      },
      keyframes: {
        floaty: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-8px)' },
        },
        pop: {
          '0%': { transform: 'scale(0.8)', opacity: '0' },
          '70%': { transform: 'scale(1.06)', opacity: '1' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
        shimmer: {
          '0%': { transform: 'translateX(-100%)' },
          '100%': { transform: 'translateX(220%)' },
        },
      },
      animation: {
        floaty: 'floaty 1.2s ease-in-out infinite',
        pop: 'pop 0.35s ease-out both',
        shimmer: 'shimmer 1.8s linear infinite',
      },
    },
  },
  plugins: [],
};
