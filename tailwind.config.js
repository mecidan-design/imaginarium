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
          50: '#FFFDF8',
          100: '#FFF7EC',
          200: '#F5E5CC',
          300: '#EDCFA0',
        },
        ink: {
          DEFAULT: '#2D1A0E',
          light: '#5C3D24',
          muted: '#8B6B4F',
        },
        machine: {
          orange: '#E8640A',
          amber: '#F59E0B',
          sage: '#5C9E5F',
          purple: '#7C3AED',
          sky: '#0EA5E9',
          rose: '#E11D48',
          cream: '#FFF7EC',
        },
      },
      backgroundImage: {
        'paper-texture': "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='300'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='300' height='300' filter='url(%23noise)' opacity='0.04'/%3E%3C/svg%3E\")",
      },
      borderRadius: {
        '4xl': '2rem',
        '5xl': '2.5rem',
      },
      animation: {
        'bounce-slow': 'bounce 2s infinite',
        'wiggle': 'wiggle 1s ease-in-out infinite',
        'float': 'float 3s ease-in-out infinite',
        'float-slow': 'float 5s ease-in-out infinite',
        'spin-slow': 'spin 8s linear infinite',
        'bob': 'bob 4s ease-in-out infinite',
        'drift': 'drift 8s ease-in-out infinite',
        'glide': 'glide 6s ease-in-out infinite',
        'dice-bounce': 'dice-bounce 0.15s ease-in-out',
        'card-pop': 'card-pop 0.25s cubic-bezier(0.34, 1.56, 0.64, 1)',
        'number-pop': 'number-pop 0.35s cubic-bezier(0.34, 1.56, 0.64, 1)',
        'slide-up': 'slide-up 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)',
      },
      keyframes: {
        wiggle: {
          '0%, 100%': { transform: 'rotate(-3deg)' },
          '50%': { transform: 'rotate(3deg)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-8px)' },
        },
        bob: {
          '0%, 100%': { transform: 'translateY(0px) rotate(0deg)' },
          '35%': { transform: 'translateY(-9px) rotate(2.5deg)' },
          '70%': { transform: 'translateY(-4px) rotate(-1.5deg)' },
        },
        drift: {
          '0%, 100%': { transform: 'translate(0px, 0px) rotate(0deg)' },
          '25%': { transform: 'translate(6px, -10px) rotate(3deg)' },
          '55%': { transform: 'translate(10px, -5px) rotate(1deg)' },
          '80%': { transform: 'translate(-4px, -8px) rotate(-2deg)' },
        },
        glide: {
          '0%, 100%': { transform: 'translateX(0px) translateY(0px)' },
          '50%': { transform: 'translateX(12px) translateY(-6px)' },
        },
        'dice-bounce': {
          '0%': { transform: 'scale(1) rotate(0deg)' },
          '40%': { transform: 'scale(0.85) rotate(-8deg)' },
          '100%': { transform: 'scale(1) rotate(0deg)' },
        },
        'card-pop': {
          '0%': { transform: 'scale(0.9)', opacity: '0' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
        'number-pop': {
          '0%': { transform: 'scale(0.5)', opacity: '0' },
          '60%': { transform: 'scale(1.2)' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
        'slide-up': {
          '0%': { transform: 'translateY(40px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
      },
      boxShadow: {
        'warm': '0 4px 24px -4px rgba(232, 100, 10, 0.25)',
        'warm-lg': '0 8px 40px -8px rgba(232, 100, 10, 0.35)',
        'card': '0 2px 16px -2px rgba(45, 26, 14, 0.15)',
        'card-hover': '0 8px 32px -4px rgba(45, 26, 14, 0.25)',
      },
    },
  },
  plugins: [],
}
