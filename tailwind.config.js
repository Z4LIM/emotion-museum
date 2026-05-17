/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#f8f5ff',
          100: '#f0eaff',
          200: '#e2d5ff',
          300: '#cbb6ff',
          400: '#ae8dff',
          500: '#9168ff',
          600: '#7a49f2',
          700: '#6737d2',
          800: '#552faf',
          900: '#472a8c',
        },
        emotion: {
          soft: '#fbf8ff',
          gentle: '#eef7ff',
          warm: '#fff4f4',
          calm: '#f2fbff',
          night: '#110f24',
          moon: '#d7d9ff',
          mist: '#f7ecff',
          blush: '#ffdff2',
          glow: '#fff6cc',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      animation: {
        'float': 'float 6s ease-in-out infinite',
        'pulse-soft': 'pulse-soft 3s ease-in-out infinite',
        'twinkle': 'twinkle 2s ease-in-out infinite',
        'drift-slow': 'drift-slow 18s ease-in-out infinite',
        'drift-soft': 'drift-soft 12s ease-in-out infinite',
        'particle-float': 'particle-float 14s linear infinite',
        'glow-wave': 'glow-wave 6s ease-in-out infinite',
        'breathe-glow': 'breathe-glow 7s ease-in-out infinite',
        'light-sweep': 'light-sweep 3.2s ease-in-out infinite',
        'trail-shimmer': 'trail-shimmer 3.6s ease-in-out infinite',
        'reveal-glow': 'reveal-glow 2.4s ease-in-out infinite',
        'pulse-ring': 'pulse-ring 2.6s ease-out infinite',
        'twinkle-soft': 'twinkle-soft 4.8s ease-in-out infinite',
        'voice-ripple': 'voice-ripple 2.4s ease-out infinite',
        'nebula-shift': 'nebula-shift 12s ease-in-out infinite',
        'halo-drift': 'halo-drift 9s ease-in-out infinite',
        'ray-sweep': 'ray-sweep 8s ease-in-out infinite',
        'constellation-flow': 'constellation-flow 4.2s ease-in-out infinite',
        'constellation-pulse': 'constellation-pulse 4.5s ease-in-out infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        'pulse-soft': {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.7' },
        },
        twinkle: {
          '0%, 100%': { opacity: '1', transform: 'scale(1)' },
          '50%': { opacity: '0.5', transform: 'scale(0.95)' },
        },
        'drift-slow': {
          '0%, 100%': { transform: 'translate3d(0px, 0px, 0px) scale(1)' },
          '50%': { transform: 'translate3d(0px, -12px, 0px) scale(1.03)' },
        },
        'drift-soft': {
          '0%, 100%': { transform: 'translate3d(0px, 0px, 0px) scale(1)' },
          '50%': { transform: 'translate3d(0px, -8px, 0px) scale(1.02)' },
        },
        'particle-float': {
          '0%': { transform: 'translate3d(0px, 10px, 0px)', opacity: '0' },
          '15%': { opacity: '0.45' },
          '85%': { opacity: '0.2' },
          '100%': { transform: 'translate3d(0px, -14px, 0px)', opacity: '0' },
        },
        'breathe-glow': {
          '0%, 100%': { opacity: '0.5', transform: 'scale(0.98)' },
          '50%': { opacity: '0.95', transform: 'scale(1.04)' },
        },
        'glow-wave': {
          '0%, 100%': { opacity: '0.55', transform: 'scale(0.98)' },
          '50%': { opacity: '0.95', transform: 'scale(1.04)' },
        },
        'light-sweep': {
          '0%': { transform: 'translateX(-120%) skewX(-18deg)', opacity: '0' },
          '20%': { opacity: '0.45' },
          '60%': { opacity: '0.2' },
          '100%': { transform: 'translateX(220%) skewX(-18deg)', opacity: '0' },
        },
        'trail-shimmer': {
          '0%': { transform: 'translateX(-115%) scaleX(0.85)', opacity: '0' },
          '30%': { opacity: '0.45' },
          '70%': { opacity: '0.16' },
          '100%': { transform: 'translateX(180%) scaleX(1.08)', opacity: '0' },
        },
        'reveal-glow': {
          '0%, 100%': { opacity: '0.38', filter: 'blur(24px)' },
          '50%': { opacity: '0.9', filter: 'blur(10px)' },
        },
        'pulse-ring': {
          '0%': { transform: 'scale(0.72)', opacity: '0.72' },
          '80%': { transform: 'scale(1.36)', opacity: '0' },
          '100%': { opacity: '0' },
        },
        'twinkle-soft': {
          '0%, 100%': { opacity: '0.28', transform: 'scale(0.96)' },
          '50%': { opacity: '0.9', transform: 'scale(1.04)' },
        },
        'voice-ripple': {
          '0%': { transform: 'scale(0.72)', opacity: '0.65' },
          '70%': { transform: 'scale(1.52)', opacity: '0' },
          '100%': { opacity: '0' },
        },
        'nebula-shift': {
          '0%, 100%': { transform: 'translate3d(0px, 0px, 0px) scale(1)' },
          '50%': { transform: 'translate3d(8px, -10px, 0px) scale(1.06)' },
        },
        'halo-drift': {
          '0%, 100%': { transform: 'translate3d(0px, 0px, 0px) scale(1)', opacity: '0.42' },
          '50%': { transform: 'translate3d(0px, -6px, 0px) scale(1.08)', opacity: '0.9' },
        },
        'ray-sweep': {
          '0%': { transform: 'rotate(0deg) scale(0.98)', opacity: '0.18' },
          '50%': { transform: 'rotate(8deg) scale(1.04)', opacity: '0.5' },
          '100%': { transform: 'rotate(0deg) scale(0.98)', opacity: '0.18' },
        },
        'constellation-flow': {
          '0%': { strokeDashoffset: '48', opacity: '0.22' },
          '50%': { strokeDashoffset: '0', opacity: '0.95' },
          '100%': { strokeDashoffset: '-48', opacity: '0.22' },
        },
        'constellation-pulse': {
          '0%, 100%': { opacity: '0.45', filter: 'drop-shadow(0 0 0 rgba(255,255,255,0))' },
          '50%': { opacity: '0.95', filter: 'drop-shadow(0 0 8px rgba(196,181,253,0.75))' },
        },
      },
    },
  },
  plugins: [],
}
