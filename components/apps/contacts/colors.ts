/** The paper the poster is printed on, and the ink that goes with it. */
export const COLORS = [
  { name: "Forest", paper: "#1d5c46", ink: "#f3f1e4" },
  { name: "Mango", paper: "#e3aa2c", ink: "#2b1d05" },
  { name: "Brick", paper: "#c4472e", ink: "#fff1ea" },
  { name: "Night", paper: "#1d2f4c", ink: "#e8eef7" },
  { name: "Stone", paper: "#d5d6d2", ink: "#1a1c1f" },
];
export type Color = (typeof COLORS)[number];
