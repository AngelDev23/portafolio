module.exports = {
  mode: "jit",
  content: [
    "./pages/**/*.{js,ts,jsx,tsx}",
    "./components/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      screens: {
        xmsmx: "295px",
        smx: "315px",
        xm: "360px",
        xsmsx: "370px",
        ms: "380px",
        msx: "410px",
        xms: "420px",
        xmstx: "450px",
        txms: "490px",
        tm: "520px",
        sm: "640px",
        smmd: "750px",
        md: "768px",
        stmd: "780px",
        lmd: "950px",
        lg: "1024px",
        xlg: "1100px",
        lgx: "1200px",
        xl: "1280px",
        xlm: "1340px",
        "2xl": "1536px",
      },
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
      fontSize: {
        smx: ["12px", "12px"],
      },
      boxShadow: {
        "card-1":
          "0px 2px 4px rgba(0, 0, 0, 0.4), 0px 7px 13px -3px rgba(0, 0, 0, 0.3), 0px -3px 0px inset rgba(0, 0, 0, 0.2)",
        "card-2":
          "0px 0px 0px 1px rgba(0, 0, 0, 0.05), 0px 0px 0px 1px inset rgb(209, 213, 219)",
        "card-3":
          "0px 3px 6px rgba(0, 0, 0, 0.16), 0px 3px 6px rgba(0, 0, 0, 0.23)",
        "card-4": "rgba(0, 0, 0, 0.24) 0px 3px 8px",
        "image-1": "0px 3px 8px rgba(0, 0, 0, 0.24)",
      },
    },
  },
  plugins: [require("@tailwindcss/line-clamp")],
};
