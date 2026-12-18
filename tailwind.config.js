/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/app/**/*.{ts,tsx}',
    './src/components/**/*.{ts,tsx}',
    './src/screens/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Fredoka One"', 'cursive'],
        body: ['Nunito', 'sans-serif'],
      },
      colors: {
        paper: {
          50: '#FFFDF9',
          100: '#FAF3E6',
          200: '#EFE0C6',
          300: '#DFC7A0',
          400: '#C9A878',
        },
        ink: {
          DEFAULT: '#2B1C12',
          light: '#593E2A',
          muted: '#856750',
        },
        // Authentic palette drawn directly from the 299 illustrated Imaginarium cards
        deck: {
          starter: '#D9814C',
          character: '#8FA373',
          object: '#E0AE42',
          phrase: '#9279B4',
          state: '#C78A32',
          twist: '#667A8E',
        },
        machine: {
          orange: '#D96B27',
          amber: '#E0AE42',
          sage: '#8FA373',
          purple: '#9279B4',
          slate: '#667A8E',
          ochre: '#C78A32',
          rose: '#C94A5A',
          cream: '#FAF3E6',
        },
      },
      borderRadius: {
        '4xl': '2rem',
        '5xl': '2.5rem',
      },
      animation: {
        'bounce-slow': 'bounce 2.4s infinite',
        'wiggle': 'wiggle 1.2s ease-in-out infinite',
        'float': 'float 3.6s ease-in-out infinite',
        'float-slow': 'float 5.5s ease-in-out infinite',
        'spin-slow': 'spin 12s linear infinite',
        'bob': 'bob 4.4s ease-in-out infinite',
        'drift': 'drift 8.5s ease-in-out infinite',
        'card-pop': 'card-pop 0.32s cubic-bezier(0.34, 1.56, 0.64, 1)',
        'deal-in': 'deal-in 0.45s cubic-bezier(0.22, 1, 0.36, 1)',
        'dice-tumble': 'dice-tumble 0.16s ease-in-out infinite',
        'medal-pop': 'medal-pop 0.55s cubic-bezier(0.34, 1.56, 0.64, 1)',
        'spark-pulse': 'spark-pulse 2.2s ease-in-out infinite',
        'slide-up': 'slide-up 0.3s cubic-bezier(0.22, 1, 0.36, 1)',
      },
      keyframes: {
        wiggle: {
          '0%, 100%': { transform: 'rotate(-2.5deg)' },
          '50%': { transform: 'rotate(2.5deg)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-8px)' },
        },
        bob: {
          '0%, 100%': { transform: 'translateY(0px) rotate(0deg)' },
          '35%': { transform: 'translateY(-8px) rotate(2deg)' },
          '70%': { transform: 'translateY(-3px) rotate(-1.5deg)' },
        },
        drift: {
          '0%, 100%': { transform: 'translate(0px, 0px) rotate(0deg)' },
          '33%': { transform: 'translate(7px, -9px) rotate(2.5deg)' },
          '66%': { transform: 'translate(-5px, -6px) rotate(-2deg)' },
        },
        'card-pop': {
          '0%': { transform: 'scale(0.88)', opacity: '0' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
        'deal-in': {
          '0%': { transform: 'translateY(-24px) scale(0.86) rotate(-5deg)', opacity: '0' },
          '70%': { transform: 'translateY(3px) scale(1.02) rotate(0.8deg)', opacity: '1' },
          '100%': { transform: 'translateY(0) scale(1) rotate(0deg)', opacity: '1' },
        },
        'dice-tumble': {
          '0%': { transform: 'scale(0.92) rotate(-14deg) translateY(-4px)' },
          '50%': { transform: 'scale(1.06) rotate(12deg) translateY(-10px)' },
          '100%': { transform: 'scale(0.95) rotate(-8deg) translateY(0px)' },
        },
        'medal-pop': {
          '0%': { transform: 'scale(0.4) rotate(-18deg)', opacity: '0' },
          '70%': { transform: 'scale(1.14) rotate(5deg)', opacity: '1' },
          '100%': { transform: 'scale(1) rotate(0deg)', opacity: '1' },
        },
        'spark-pulse': {
          '0%, 100%': { boxShadow: '0 4px 20px rgba(146, 121, 180, 0.32), 0 0 0 0 rgba(224, 174, 66, 0.35)' },
          '50%': { boxShadow: '0 6px 28px rgba(146, 121, 180, 0.5), 0 0 0 6px rgba(224, 174, 66, 0)' },
        },
        'slide-up': {
          '0%': { transform: 'translateY(28px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
      },
      boxShadow: {
        'warm': '0 6px 24px -6px rgba(217, 107, 39, 0.28)',
        'warm-lg': '0 12px 36px -8px rgba(217, 107, 39, 0.36)',
        'card': '0 6px 18px -4px rgba(43, 28, 18, 0.16), 0 2px 6px -1px rgba(43, 28, 18, 0.08)',
        'card-hover': '0 16px 34px -6px rgba(43, 28, 18, 0.24), 0 4px 10px -2px rgba(43, 28, 18, 0.1)',
        'tabletop': 'inset 0 2px 16px rgba(43, 28, 18, 0.05), 0 1px 0 rgba(255, 255, 255, 0.75)',
      },
    },
  },
  plugins: [],
}
