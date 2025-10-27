/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        white: "#ffffff",
        darkGreen: "#016b36",
        greyGreen: "#76b595",
        limeGreen: "#59f222",
      },
      backgroundColor: {
        page: "#ffffff", 
      },
    },
  },
  plugins: [],
};
