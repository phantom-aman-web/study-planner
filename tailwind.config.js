/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        charcoal: {
          50: '#F9FAFB',
          100: '#F3F4F6',
          200: '#E5E7EB',
          700: '#374151',
          800: '#1F2937',
          900: '#111827',
        },
        pastel: {
          yellow: '#FEF08A',
          yellowLight: '#FEF9C3',
          pink: '#FBCFE8',
          pinkLight: '#FCE7F3',
          lavender: '#DDD6FE',
          lavenderLight: '#EDE9FE',
          mint: '#A7F3D0',
          mintLight: '#D1FAE5',
          sky: '#BAE6FD',
          skyLight: '#E0F2FE',
        }
      },
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'soft': '0 10px 25px -5px rgba(0, 0, 0, 0.03), 0 8px 10px -6px rgba(0, 0, 0, 0.02)',
        'soft-lg': '0 20px 35px -10px rgba(0, 0, 0, 0.05), 0 10px 15px -5px rgba(0, 0, 0, 0.03)',
        'pastel': '0 8px 25px -4px rgba(254, 240, 138, 0.4)',
      },
      borderRadius: {
        'xl': '0.875rem', // 14px
        '2xl': '1.25rem', // 20px
        '3xl': '1.75rem', // 28px
      }
    },
  },
  plugins: [],
}
