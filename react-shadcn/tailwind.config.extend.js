/** Merge into your existing tailwind.config.js -> theme.extend */
/** @type {import('tailwindcss').Config} */
module.exports = {
  theme: {
    extend: {
      animation: {
        marquee: "marquee var(--duration, 30s) linear infinite",
        // Not in the supplied config, but marquee.tsx uses it for direction="right":
        "marquee-reverse": "marquee-reverse var(--duration, 30s) linear infinite",
      },
      keyframes: {
        marquee: { to: { transform: "translateX(-50%)" } },
        "marquee-reverse": { from: { transform: "translateX(-50%)" }, to: { transform: "translateX(0)" } },
      },
    },
  },
}
