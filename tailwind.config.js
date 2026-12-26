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
        shake: {
          '0%, 100%': { transform: 'translateX(0)' },
          '20%': { transform: 'translateX(-6px)' },
          '40%': { transform: 'translateX(6px)' },
          '60%': { transform: 'translateX(-4px)' },
          '80%': { transform: 'translateX(4px)' },
        },
        slideUp: {
          '0%': { transform: 'translateY(14px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        bounceIn: {
          '0%': { transform: 'scale(0.9)', opacity: '0' },
          '60%': { transform: 'scale(1.03)', opacity: '1' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
        floatUp: {
          '0%': { transform: 'translateY(6px) scale(0.85)', opacity: '0' },
          '18%': { transform: 'translateY(-4px) scale(1.08)', opacity: '1' },
          '100%': { transform: 'translateY(-52px) scale(1.05)', opacity: '0' },
        },
        comboPop: {
          '0%': { transform: 'scale(0.4) rotate(-8deg)', opacity: '0' },
          '35%': { transform: 'scale(1.15) rotate(2deg)', opacity: '1' },
          '75%': { transform: 'scale(0.98) rotate(0deg)', opacity: '1' },
          '100%': { transform: 'scale(1.06) rotate(0deg)', opacity: '0' },
        },
        glowPulse: {
          '0%, 100%': { boxShadow: '0 0 0 0 rgba(255, 150, 0, 0.5)' },
          '50%': { boxShadow: '0 0 0 6px rgba(255, 150, 0, 0)' },
        },
        wiggle: {
          '0%, 100%': { transform: 'rotate(0deg)' },
          '25%': { transform: 'rotate(-4deg)' },
          '75%': { transform: 'rotate(4deg)' },
        },
        twinkle: {
          '0%, 100%': { opacity: '0.3', transform: 'scale(0.8)' },
          '50%': { opacity: '1', transform: 'scale(1.2)' },
        },
        trophyPop: {
          '0%': { transform: 'scale(0.3) rotate(-18deg)', opacity: '0' },
          '60%': { transform: 'scale(1.16) rotate(6deg)', opacity: '1' },
          '100%': { transform: 'scale(1) rotate(0deg)', opacity: '1' },
        },
      },
      animation: {
        floaty: 'floaty 1.2s ease-in-out infinite',
        pop: 'pop 0.35s ease-out both',
        shimmer: 'shimmer 1.8s linear infinite',
        shake: 'shake 0.4s ease-in-out',
        'slide-up': 'slideUp 0.35s cubic-bezier(0.22, 1, 0.36, 1) both',
        'bounce-in': 'bounceIn 0.4s ease-out both',
        'float-up': 'floatUp 1.1s cubic-bezier(0.2, 0.7, 0.3, 1) forwards',
        'combo-pop': 'comboPop 0.95s cubic-bezier(0.22, 1, 0.36, 1) both',
        'glow-pulse': 'glowPulse 1.6s ease-in-out infinite',
        wiggle: 'wiggle 0.5s ease-in-out',
        twinkle: 'twinkle 1.4s ease-in-out infinite',
        'trophy-pop': 'trophyPop 0.7s cubic-bezier(0.34, 1.56, 0.64, 1) both',
      },
    },
  },
  plugins: [],
};
