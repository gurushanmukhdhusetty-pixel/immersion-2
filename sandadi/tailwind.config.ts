import type { Config } from "tailwindcss";

/* SANDADI identity: royal indigo brand, marigold celebration highlight, cool lilac-white canvas.
   Legacy token names (accent/magenta/violet/flame/rhythm) are mapped onto this palette. */
const brand = { DEFAULT: "#3A2A8C", soft: "#ECE9FA", deep: "#271B66" };
export default {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: { DEFAULT: "#1A1630", soft: "#47425E", mute: "#7A758F" },
        cream: { DEFAULT: "#F7F6FB", deep: "#EEECF6" },
        line: "#E3E0EE",
        brand,
        accent: brand,
        magenta: brand,
        violet: brand,
        gold: { DEFAULT: "#F2A81D", soft: "#FFF4DC", ink: "#8A5A00" },
        marigold: { DEFAULT: "#9A6500", soft: "#FFF4DC" },
        flame: { DEFAULT: "#C23A2E", soft: "#FCECEA" },
        leaf: { DEFAULT: "#1B7F55", soft: "#E3F4EC" },
      },
      fontFamily: {
        display: ["var(--font-display)", "system-ui", "sans-serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
      },
      backgroundImage: {
        rhythm: "linear-gradient(#3A2A8C,#3A2A8C)",
        "rhythm-soft": "linear-gradient(#ECE9FA,#ECE9FA)",
      },
      boxShadow: {
        soft: "0 1px 2px rgba(26,22,48,.04), 0 4px 16px -6px rgba(26,22,48,.08)",
        lift: "0 2px 4px rgba(26,22,48,.05), 0 16px 32px -12px rgba(58,42,140,.22)",
      },
      keyframes: {
        beat: { "0%,100%": { opacity: ".3" }, "50%": { opacity: "1" } },
        rise: { from: { opacity: "0", transform: "translateY(6px)" }, to: { opacity: "1", transform: "none" } },
        fade: { from: { opacity: "0" }, to: { opacity: "1" } },
      },
      animation: { beat: "beat 1s ease-in-out infinite", rise: "rise .4s ease-out both", fade: "fade .25s ease both" },
    },
  },
  plugins: [],
} satisfies Config;
