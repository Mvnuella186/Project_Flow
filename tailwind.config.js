/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'bank-primary': '#1f2937',     // Dark grey
        'bank-secondary': '#111827',   // Darker grey
        'bank-accent': '#eab308',      // Bank yellow
        'bank-success': '#10b981',     // Success green
        'bank-warning': '#f59e0b',     // Warning amber
        'bank-danger': '#ef4444',      // Danger red
        'bank-gray': '#6b7280',        // Gray
      },
      fontFamily: {
        'sans': ['Inter', 'system-ui', 'sans-serif'],
      }
    },
  },
  plugins: [],
}