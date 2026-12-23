import type { SkillCategory } from "@/content/types";
import { codeFile, FOLDERS, site } from "@/lib/content";
import { AppIcon } from "../../icons/app-icons";
import { Brand, hasBrand, isDrawn } from "../../icons/brand";
import { Glyph } from "../../icons/glyphs";
import { GLYPHS, HUES, SkillMark } from "../activity/marks";

/** The page VS Code opens with: every skill as one piece of code. */
export const STACK = "stack.ts";

const skillAt = new Map(
  site.skills.flatMap((skill) => {
    const file = codeFile(skill);
    return file ? [[file.path, skill] as const] : [];
  }),
);
const typeAt = new Map(Object.entries(FOLDERS).map(([type, folder]) => [folder, type as SkillCategory]));
const plain: Record<string, string> = { [STACK]: "TypeScript", "package.json": "npm" };

/** The logo of what a file is written in or for. */
export function FileMark({ path, size = 16 }: { path: string; size?: number }) {
  const skill = skillAt.get(path);
  if (skill) return <SkillMark skill={skill} size={size} />;
  if (plain[path]) return <Brand name={plain[path]} size={size} />;
  return (
    <svg viewBox="0 0 20 20" width={size} height={size} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className="flex-none text-[#2f6f9f] dark:text-[#7db5ee]">
      <rect x="1.2" y="4" width="17.6" height="12" rx="2.6" />
      <path d="M4.4 12.8V7.4l2.5 3 2.5-3v5.4M14.2 7.2v5.2M12 10.5l2.2 2.3 2.2-2.3" />
    </svg>
  );
}

/** A folder in the color of its type, with the sign of that type on it. */
export function FolderMark({ name, open, size = 18 }: { name: string; open: boolean; size?: number }) {
  const type = typeAt.get(name);
  const hue = type ? HUES[type] : "#8390a4";
  return (
    <span aria-hidden="true" className="relative flex-none" style={{ width: size, height: size }}>
      <svg viewBox="0 0 20 20" width={size} height={size} className="block">
        <path d="M1.5 5.4a1.9 1.9 0 0 1 1.9-1.9h3.5c.5 0 1 .2 1.4.6l1 1c.3.3.6.4 1 .4h6.3a1.9 1.9 0 0 1 1.9 1.9v7.2a1.9 1.9 0 0 1-1.9 1.9H3.4a1.9 1.9 0 0 1-1.9-1.9Z" fill={open ? `color-mix(in oklab, ${hue}, #000 28%)` : hue} />
        {open && <path d="M4.2 8.4h14c.7 0 1.1.6.9 1.2l-1.6 5.8a1.5 1.5 0 0 1-1.4 1.1H3.2c-.9 0-1.6-.8-1.4-1.6l1.3-5.6c.1-.5.6-.9 1.1-.9Z" fill={hue} />}
      </svg>
      {type && <Glyph name={GLYPHS[type]} size={size * 0.6} className="absolute bottom-0 right-[-1px] text-white" />}
    </span>
  );
}

/** A tool as an app tile. The ones on this desktop keep their own icon. */
export function ToolMark({ name, size }: { name: string; size: number }) {
  if (name === "VS Code") return <AppIcon id="vscode" size={size} />;
  if (name === "Premiere Pro") return <AppIcon id="premiere" size={size} />;
  if (hasBrand(name) && !isDrawn(name)) return <Brand name={name} size={size} />;
  const skill = site.skills.find((s) => s.name === name);
  return (
    <span aria-hidden="true" className="grid flex-none place-items-center rounded-[22%] border border-black/[0.08] bg-white shadow-[0_1px_2px_rgb(0_0_0/.08)] dark:border-white/[0.09] dark:bg-[#2c2c2e]" style={{ width: size, height: size }}>
      {skill && <SkillMark skill={skill} size={size * 0.62} />}
    </span>
  );
}
