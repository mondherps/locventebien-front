/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{vue,js,ts,jsx,tsx}'],
  theme: {
    extend: {},
  },
  plugins: [],
  // Tailwind sert à la mise en page et au responsive, Vuetify aux composants.
  // Le reset CSS de Tailwind (preflight) est désactivé pour ne pas écraser
  // les styles de base de Vuetify.
  corePlugins: {
    preflight: false,
  },
}
