/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      keyframes: {
        "modal-in": {
          "0%": { opacity: "0", transform: "scale(0.95) translateY(10px)" },
          "100%": { opacity: "1", transform: "scale(1) translateY(0)" },
        },
        "fade-slide-down": {
          "0%": { opacity: "0", transform: "translateY(-8px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-8px)" },
        },
        "float-tilt": {
          "0%, 100%": { transform: "translateY(0) rotate(-0.6deg)" },
          "50%": { transform: "translateY(-6px) rotate(0.6deg)" },
        },
        "float-tilt-2": {
          "0%, 100%": { transform: "translateY(0) rotate(0.8deg)" },
          "50%": { transform: "translateY(-7px) rotate(-0.8deg)" },
        },
        "float-tilt-3": {
          "0%, 100%": { transform: "translateY(0) rotate(-1deg)" },
          "50%": { transform: "translateY(-5px) rotate(1deg)" },
        },
        "float-tilt-4": {
          "0%, 100%": { transform: "translateY(0) rotate(0.5deg)" },
          "50%": { transform: "translateY(-6px) rotate(-0.5deg)" },
        },
      },
      animation: {
        "modal-in": "modal-in 0.25s ease-out both",
        "fade-slide-down": "fade-slide-down 0.3s ease-out both",
        float: "float 4s ease-in-out infinite",
        "float-tilt": "float-tilt 5s ease-in-out infinite",
        "float-tilt-2": "float-tilt-2 5.5s ease-in-out infinite",
        "float-tilt-3": "float-tilt-3 4.5s ease-in-out infinite",
        "float-tilt-4": "float-tilt-4 5s ease-in-out infinite",
      },
    },
  },
  plugins: [],
}