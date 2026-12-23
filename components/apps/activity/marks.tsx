import type { Skill, SkillCategory } from "@/content/types";
import { Brand, hasBrand } from "../../icons/brand";
import { Glyph, type GlyphName } from "../../icons/glyphs";

/** The metal each part of the chip is made of. The sidebar uses the same colors as its key. */
export const HUES: Record<SkillCategory, string> = {
  Frontend: "#c9763f",
  "Mobile and watch": "#3d9a7a",
  Backend: "#5f8bbd",
  Database: "#3f97a8",
  "AI and machine learning": "#b9953a",
  Hardware: "#b8574a",
  "Maps and APIs": "#7d9a48",
  "Hosting and deployment": "#8390a4",
  Testing: "#ab6a88",
  "Developer tools": "#9c8262",
  Design: "#c4637a",
  "Video and filming": "#8675ae",
  "Learning now": "#5fa39a",
};

export const GLYPHS: Record<SkillCategory, GlyphName> = {
  Frontend: "layout",
  "Mobile and watch": "phone",
  Backend: "server",
  Database: "database",
  "AI and machine learning": "nodes",
  Hardware: "chip",
  "Maps and APIs": "pin",
  "Hosting and deployment": "cloud",
  Testing: "check",
  "Developer tools": "terminal",
  Design: "color",
  "Video and filming": "film",
  "Learning now": "book",
};

/** The real logo, or a tile in the color of its type for things that have none. */
export function SkillMark({ skill, size }: { skill: Pick<Skill, "name" | "category">; size: number }) {
  if (hasBrand(skill.name)) return <Brand name={skill.name} size={size} />;
  return (
    <span className="grid flex-none place-items-center rounded-[25%] text-white" style={{ width: size, height: size, background: `color-mix(in oklab, ${HUES[skill.category]} 84%, #000)` }}>
      <Glyph name={GLYPHS[skill.category]} size={size * 0.68} />
    </span>
  );
}
