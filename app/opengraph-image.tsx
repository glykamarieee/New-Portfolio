import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";
import { site } from "@/lib/content";

const { name, role } = site.profile;

export const alt = `${name}'s portfolio: a desktop with a Dock full of apps. ${role}.`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const read = (file: string) => readFile(path.join(process.cwd(), "app", file));

/** The picture shown when the link is shared. The words come from /content. */
export default async function ShareImage() {
  const [backdrop, medium, semibold] = await Promise.all([read("share-backdrop.png"), read("fonts/inter-500.woff"), read("fonts/inter-600.woff")]);
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", alignItems: "center", fontFamily: "Inter", color: "#17191c", position: "relative" }}>
        {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
        <img src={`data:image/png;base64,${backdrop.toString("base64")}`} width={size.width} height={size.height} style={{ position: "absolute", inset: 0 }} />
        <div style={{ marginTop: 82, fontSize: 50, fontWeight: 600, letterSpacing: "-0.028em" }}>{`${name}’s`}</div>
        <div style={{ position: "absolute", top: 424, fontSize: 31, fontWeight: 500, letterSpacing: "-0.012em", color: "#45474d" }}>{role}</div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Inter", data: medium, weight: 500, style: "normal" },
        { name: "Inter", data: semibold, weight: 600, style: "normal" },
      ],
    },
  );
}
