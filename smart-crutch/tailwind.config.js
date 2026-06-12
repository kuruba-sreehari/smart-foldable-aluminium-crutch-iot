/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        exo: ['"Exo 2"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
        sans: ['Nunito', 'sans-serif'],
      },
      colors: {
        cyan: {
          400: '#22d3ee',
          500: '#06b6d4',
          glow: '#00ffff',
        },
        neon: {
          blue: '#00b4ff',
          cyan: '#00ffff',
          green: '#00ff88',
          red: '#ff003c',
          yellow: '#ffee00',
        },
        dark: {
          900: '#020818',
          800: '#040f24',
          700: '#071630',
          600: '#0a1d40',
          500: '#0d2450',
        },
      },
      animation: {
        pulse2: 'pulse2 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        float: 'float 6s ease-in-out infinite',
        scanline: 'scanline 3s linear infinite',
        heartbeat: 'heartbeat 1.5s ease-in-out infinite',
        glow: 'glow 2s ease-in-out infinite alternate',
        'spin-slow': 'spin 8s linear infinite',
      },
      keyframes: {
        pulse2: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.4' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        scanline: {
          '0%': { transform: 'translateY(-100%)' },
          '100%': { transform: 'translateY(100vh)' },
        },
        heartbeat: {
          '0%, 100%': { transform: 'scale(1)' },
          '14%': { transform: 'scale(1.15)' },
          '28%': { transform: 'scale(1)' },
          '42%': { transform: 'scale(1.1)' },
          '56%': { transform: 'scale(1)' },
        },
        glow: {
          '0%': { boxShadow: '0 0 5px #00ffff, 0 0 10px #00ffff' },
          '100%': { boxShadow: '0 0 20px #00ffff, 0 0 40px #00b4ff, 0 0 60px #0055ff' },
        },
      },
      backdropBlur: {
        xs: '2px',
      },
      boxShadow: {
        'neon-cyan': '0 0 10px #00ffff, 0 0 20px #00b4ff',
        'neon-blue': '0 0 10px #00b4ff, 0 0 20px #0055ff',
        'neon-red': '0 0 10px #ff003c, 0 0 20px #ff0066',
        'neon-green': '0 0 10px #00ff88, 0 0 20px #00cc66',
        glass: '0 8px 32px rgba(0, 180, 255, 0.1)',
      },
    },
  },
  plugins: [],
}
