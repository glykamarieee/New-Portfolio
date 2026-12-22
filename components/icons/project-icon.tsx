import Image from "next/image";

/** Projects with an icon file in /public/brand/projects. */
const icons = new Set(["safetrack", "safetrack-watch", "restocksense", "first-portfolio", "new-portfolio"]);
export const hasProjectIcon = (slug: string) => icons.has(slug);

/** The project's real app icon. */
export function ProjectIcon({ slug, size, className = "", eager }: { slug: string; size: number; className?: string; eager?: boolean }) {
  return <Image src={`/brand/projects/${slug}.webp`} alt="" width={size} height={size} loading={eager ? "eager" : "lazy"} className={`flex-none ${className}`} style={{ width: size, height: size, filter: "drop-shadow(0 0 .5px rgb(0 0 0 / .5)) drop-shadow(0 1px 1px rgb(0 0 0 / .14))" }} />;
}
