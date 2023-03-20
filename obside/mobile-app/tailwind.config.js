module.exports = {
  mode: "jit",
  content: ["./App.js", "./src/*.js", "./src/**/*.js"],
  theme: {
    extend: {
      colors: {
        default: {
          DEFAULT: "#36bfeb",
          50: "#ddf4fc",
          100: "#caeefa",
          200: "#a5e2f6",
          300: "#80d7f2",
          400: "#5bcbef",
          500: "#36bfeb",
          600: "#15a5d4",
          700: "#107ea1",
          800: "#0b566e",
          900: "#062e3b",
        },
      },
    },
  },
  plugins: [],
  corePlugins: require("tailwind-rn/unsupported-core-plugins"),
};
