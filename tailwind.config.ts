import type { Config } from "tailwindcss";

const config: Config = {
  // Tell Tailwind which files to scan for class names
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      // Acme Co brand color palette
      colors: {
        ink:    "#1A1A1A", // primary text (near black)
        lime:   { DEFAULT: "#8DC63F" }, // accent — highlights, tags, dividers
        forest: "#1B4332", // dark green — buttons, nav, backgrounds
        slate:  "#64748B", // secondary text
      },
      // Inter is the only font — heading and body both use it
      fontFamily: {
        heading: ["var(--font-inter)", "system-ui", "sans-serif"],
        body:    ["var(--font-inter)", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;
