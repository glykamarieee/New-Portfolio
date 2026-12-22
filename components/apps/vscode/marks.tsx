import { AppIcon } from "../../icons/app-icons";

/** The small colored letters beside file names. [text, light, dark] */
const marks: Record<string, [string, string, string]> = {
  ts: ["TS", "#0b629b", "#5cb0ea"],
  tsx: ["TS", "#0b629b", "#5cb0ea"],
  js: ["JS", "#7d6000", "#e3c34c"],
  css: ["#", "#1c66a6", "#6cb2ee"],
  html: ["<>", "#ad3d16", "#f0906a"],
  kt: ["K", "#7032d8", "#bb9af7"],
  sql: ["db", "#0c6f50", "#58cfa8"],
  py: ["py", "#2a5f88", "#7ab8e6"],
  cpp: ["C+", "#3b4a9b", "#9aa8f0"],
  c: ["C", "#3b4a9b", "#9aa8f0"],
  php: ["ph", "#5b559b", "#b1abf0"],
  java: ["J", "#a8480f", "#f0a06a"],
  sh: ["$", "#3f4650", "#b7bfca"],
  json: ["{}", "#7d6000", "#e3c34c"],
  cs: ["C#", "#5a3e99", "#b8a0f2"],
  yml: ["!", "#8f3a5c", "#eb9bbb"],
  md: ["M", "#0b629b", "#5cb0ea"],
  dockerfile: ["D", "#1f5f8b", "#6cb2ee"],
};

export function FileMark({ name }: { name: string }) {
  const [text, light, dark] = marks[name.toLowerCase().split(/[./]/).pop() ?? ""] ?? ["=", "#54565c", "#b0b1b7"];
  return (
    <span aria-hidden="true" className="w-[17px] flex-none text-center font-mono text-[10px] font-bold leading-none tracking-[-0.04em] text-(--l) dark:text-(--d)" style={{ ["--l" as string]: light, ["--d" as string]: dark }}>
      {text}
    </span>
  );
}

const tiles = ["#2d5f8b", "#7a4a86", "#2f6f5b", "#8f4a2c", "#4a5568", "#8a3f5c"];

/** Tools that live in the Dock keep their icon. The rest get a plain tile. */
export function ToolMark({ name, size }: { name: string; size: number }) {
  if (name === "VS Code") return <AppIcon id="vscode" size={size} />;
  if (name === "Premiere Pro") return <AppIcon id="premiere" size={size} />;
  const color = tiles[[...name].reduce((sum, c) => sum + c.charCodeAt(0), 0) % tiles.length];
  return (
    <span aria-hidden="true" className="grid flex-none place-items-center rounded-[22%] font-semibold text-white" style={{ width: size, height: size, background: color, fontSize: size * 0.46 }}>
      {name[0]}
    </span>
  );
}
