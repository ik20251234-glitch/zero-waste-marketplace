export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif']
      },
      colors: {
        forest: '#16a34a',
        trust: '#2563eb',
        urgency: '#f97316'
      },
      boxShadow: {
        glow: '0 18px 70px rgba(37, 99, 235, 0.18)'
      }
    }
  },
  plugins: []
};
