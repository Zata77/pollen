/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        // Palette Pollen
        bg: "#F8FAF5",
        primary: "#D4A64A", // Or olive
        olive: "#3F5F45",
        darktext: "#1F2933",
        muted: "#6B7280",
        border: "#E5E7EB",
        success: "#2E7D52",
        alert: "#B8860B",
        danger: "#C0392B",
      },
      fontFamily: {
        sans: ['"Inter"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: "0 1px 3px rgba(0,0,0,.04), 0 4px 12px rgba(0,0,0,.04)",
      },
    },
  },
  plugins: [],
};
