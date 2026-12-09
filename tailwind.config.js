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
        accent: "#0a60ff", // macOS menu highlight / selection blue
      },
      keyframes: {
        flash: { from: { opacity: ".95" }, to: { opacity: "0" } },
        menu: { from: { opacity: "0", transform: "scale(.98)" }, to: { opacity: "1", transform: "none" } },
        pop: { from: { opacity: "0", transform: "scale(1.6) translateY(-14px)" }, to: { opacity: "1", transform: "none" } },
        count: { from: { opacity: "0", transform: "scale(1.25)" }, "25%": { opacity: "1" }, to: { opacity: ".15", transform: "scale(.85)" } },
      },
      animation: {
        flash: "flash .35s ease-out",
        menu: "menu .08s ease-out",
        pop: "pop .3s cubic-bezier(.2,.8,.3,1)",
        count: "count 1s ease-out forwards",
      },
    },
  },
  plugins: [],
};