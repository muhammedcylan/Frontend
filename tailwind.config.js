/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{html,ts}",
  ],
  theme: {
    extend: {
      colors: {
        dark: {
          bg: '#121212',
          card: '#1e1e1e',
          border: '#2a2a2a',
          hover: '#252525',
        },
        brand: {
          primary: '#667eea',
          secondary: '#764ba2',
          accent: '#ffab40',
        }
      }
    },
  },
  plugins: [],
}

