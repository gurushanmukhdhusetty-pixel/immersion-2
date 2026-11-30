import type { Config } from "tailwindcss";

/* Minimal palette: paper + ink, one vermilion accent, quiet status tones.
   Legacy token names (violet/magenta/flame/marigold/rhythm) are mapped onto this palette. */
const accent = { DEFAULT: "#C2412D", soft: "#F7EAE6" };
export default {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: { DEFAULT: "#151515", soft: "#3F3F3F", mute: "#77746F" },
        cream: { DEFAULT: "#FAF9F6", deep: "#F2F0EB" },
        line: "#E6E3DD",
        accent,
        magenta: accent,
        flame: accent,
        violet: { DEFAULT: "#3F3F3F", soft: "#F2F0EB" },
        marigold: { DEFAULT: "#B07A1F", soft: "#F8F1E3" },
        leaf: { DEFAULT: "#2E7253", soft: "#E9F2EC" },
      },
      fontFamily: {
        display: ["var(--font-display)", "Georgia", "serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
      },
      backgroundImage: {
        rhythm: "linear-gradient(#151515,#151515)",
        "rhythm-soft": "linear-gradient(#F2F0EB,#F2F0EB)",
      },
      keyframes: {
        beat: { "0%,100%": { opacity: ".25" }, "50%": { opacity: "1" } },
        rise: { from: { opacity: "0", transform: "translateY(8px)" }, to: { opacity: "1", transform: "none" } },
        fade: { from: { opacity: "0" }, to: { opacity: "1" } },
      },
      animation: {
        beat: "beat 1s ease-in-out infinite",
        rise: "rise .5s cubic-bezier(.2,.7,.2,1) both",
        fade: "fade .3s ease both",
      },
    },
  },
  plugins: [],
} satisfies Config;
