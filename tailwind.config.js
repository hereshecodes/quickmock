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
          DEFAULT: '#14f06e',
          hover: '#1aff7a',
          dim: '#0a8c3e',
        },
        accent: {
          DEFAULT: '#f0a830',
          hover: '#ffc04d',
        },
        dark: {
          DEFAULT: '#0a0f0a',
          card: '#0d1a0d',
          border: '#1a3d1a',
          glow: '#14f06e',
        },
        terminal: {
          bright: '#14f06e',
          normal: '#0fd860',
          dim: '#0a8c3e',
          amber: '#f0a830',
        },
      },
      fontFamily: {
        sans: ['Share Tech Mono', 'JetBrains Mono', 'Courier New', 'monospace'],
        mono: ['Share Tech Mono', 'JetBrains Mono', 'Courier New', 'monospace'],
      },
      animation: {
        'fade-in': 'fadeIn 0.3s ease-out',
        'glow-pulse': 'glowPulse 2s ease-in-out infinite',
        'scanline': 'scanline 8s linear infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        glowPulse: {
          '0%, 100%': { boxShadow: '0 0 4px #14f06e' },
          '50%': { boxShadow: '0 0 8px #14f06e, 0 0 16px #14f06e' },
        },
        scanline: {
          '0%': { transform: 'translateY(-100%)' },
          '100%': { transform: 'translateY(100vh)' },
        },
      },
      boxShadow: {
        'terminal': '0 0 10px #14f06e, inset 0 0 20px rgba(20, 240, 110, 0.1)',
        'terminal-sm': '0 0 5px #14f06e',
      },
    },
  },
  plugins: [],
}
