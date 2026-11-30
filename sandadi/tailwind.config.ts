import type { Config } from "tailwindcss";

export default {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: { DEFAULT: "#170A24", soft: "#3B2A4D", mute: "#6E5F80" },
        cream: { DEFAULT: "#FFF8F0", deep: "#FBEBDD" },
        violet: { DEFAULT: "#6D28F0", soft: "#EFE7FF" },
        magenta: { DEFAULT: "#E5177B", soft: "#FFE3F0" },
        flame: { DEFAULT: "#FF5E2B", soft: "#FFE8DE" },
        marigold: { DEFAULT: "#FFB21A", soft: "#FFF2D6" },
        leaf: { DEFAULT: "#0F9D6B", soft: "#DDF6EC" },
      },
      fontFamily: {
        display: ["var(--font-display)", "system-ui", "sans-serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
      },
      backgroundImage: {
        rhythm: "linear-gradient(115deg,#6D28F0 0%,#E5177B 42%,#FF5E2B 72%,#FFB21A 100%)",
        "rhythm-soft": "linear-gradient(115deg,#EFE7FF 0%,#FFE3F0 45%,#FFE8DE 75%,#FFF2D6 100%)",
      },
      keyframes: {
        beat: { "0%,100%": { transform: "scaleY(0.35)" }, "50%": { transform: "scaleY(1)" } },
        rise: { from: { opacity: "0", transform: "translateY(14px)" }, to: { opacity: "1", transform: "none" } },
        marquee: { from: { transform: "translateX(0)" }, to: { transform: "translateX(-50%)" } },
        pulsering: { "0%": { transform: "scale(.8)", opacity: ".7" }, "100%": { transform: "scale(1.6)", opacity: "0" } },
      },
      animation: {
        beat: "beat 1s ease-in-out infinite",
        rise: "rise .6s cubic-bezier(.2,.7,.2,1) both",
        marquee: "marquee 30s linear infinite",
        pulsering: "pulsering 1.6s ease-out infinite",
      },
    },
  },
  plugins: [],
} satisfies Config;
