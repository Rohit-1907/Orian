/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        paper: '#FBFBF7',
        cream: '#F1F1EA',
        ink: '#0B0B0C',
        coal: '#151517',
        smoke: '#222226',
        linelight: '#E3E3DB',
        linedark: '#2B2B30',
        ember: '#FF6A2A',
        cyan: '#22D3EE',
        green: '#34D399',
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'sans-serif'],
        sans: ['Inter', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      maxWidth: {
        content: '1200px',
      },
    },
  },
  plugins: [],
}
