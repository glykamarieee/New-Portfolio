import Image from "next/image";

/** Projects with an icon file in /public/brand/projects. */
const icons = new Set(["safetrack", "safetrack-watch", "queueai", "nuu", "restocksense"]);
export const hasProjectIcon = (slug: string) => icons.has(slug);

/** Ducq was QueueAI first. Its links keep the old name, its files do not. */
export const projectIcon = (slug: string) => `/brand/projects/${slug === "queueai" ? "ducq" : slug}.webp`;

/** The project's real app icon. */
export function ProjectIcon({ slug, size, className = "", eager }: { slug: string; size: number; className?: string; eager?: boolean }) {
  return <Image src={projectIcon(slug)} alt="" width={size} height={size} loading={eager ? "eager" : "lazy"} className={`flex-none ${className}`} style={{ width: size, height: size, filter: "drop-shadow(0 0 .5px rgb(0 0 0 / .5)) drop-shadow(0 1px 1px rgb(0 0 0 / .14))" }} />;
}
