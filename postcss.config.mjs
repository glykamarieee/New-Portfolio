import path from "node:path";

const config = {
  plugins: {
    "@tailwindcss/postcss": {},
    // Older phones: see the notes in each.
    [path.join(process.cwd(), "postcss-old-phones.cjs")]: {},
    "@csstools/postcss-cascade-layers": {},
  },
};

export default config;
