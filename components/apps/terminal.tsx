"use client";

import { useEffect, useRef, useState } from "react";
import { site } from "@/lib/content";
import { useMenus } from "@/lib/store/ui";
import { useWindow } from "../system/window-context";
import { Console, type ConsoleHandle } from "../ui/console";

const menu = [
  ["Who Is This?", "whoami"],
  ["List Projects", "projects"],
  ["List Skills", "skills"],
  ["Show Everything That Works", "help"],
  ...(site.hasResume ? [["Open Resume", "resume"]] : []),
  ["Show Contact Details", "contact"],
];

export default function Terminal() {
  const { id, setTitle, close } = useWindow();
  const shell = useRef<ConsoleHandle>(null);
  const [greeting] = useState(() => {
    const now = new Date();
    const day = now.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" }).replace(",", "");
    return [`Last login: ${day} ${now.toLocaleTimeString("en-GB")} on ttys000`];
  });

  useEffect(() => setTitle("Terminal"), [setTitle]);
  useMenus(
    id,
    () => [
      {
        title: "Shell",
        items: [
          ...menu.map(([label, line]) => ({ label, run: () => shell.current?.type(line) })),
          "divider",
          { label: "Clear Screen", hint: "Ctrl+L", run: () => shell.current?.type("clear") },
        ],
      },
    ],
    [],
  );

  return (
    <div className="h-full bg-[#17181b]">
      <Console ref={shell} greeting={greeting} first="neofetch" keys onExit={close} />
    </div>
  );
}
