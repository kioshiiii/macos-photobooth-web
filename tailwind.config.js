/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["-apple-system", "BlinkMacSystemFont", '"SF Pro Text"', "system-ui", "sans-serif"],
      },
      colors: {
        desk: "#e8e9ea",
        titlebar: "#ececec",
        cam: "#969696",
        toolbar: "#d0d1d3",
        btn: "#9a9b9d",
      },
      keyframes: { flash: { from: { opacity: ".95" }, to: { opacity: "0" } } },
      animation: { flash: "flash .35s ease-out" },
    },
  },
  plugins: [],
};