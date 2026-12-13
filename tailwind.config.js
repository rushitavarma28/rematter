/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        forest: '#254C3A', forest2: '#1B382B', sage: '#879B83', sagelight: '#DCE5D8',
        olive: '#A6A17A', ivory: '#F5F3EB', cream: '#FBFAF5', sand: '#DED4C1', sandlight: '#EFE9DC',
        brown: '#795B43', charcoal: '#303832', ink: '#232A26'
      },
      fontFamily: {
        sans: ['Manrope', 'ui-sans-system', 'system-ui', 'sans-serif'],
        serif: ['Fraunces', 'Georgia', 'serif']
      },
      boxShadow: {
        soft: '0 10px 35px rgba(37,76,58,0.08)',
        card: '0 2px 14px rgba(37,76,58,0.07), 0 1px 3px rgba(48,56,50,0.06)'
      }
    }
  },
  plugins: []
}
