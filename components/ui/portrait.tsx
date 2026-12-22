import Image from "next/image";
import { site } from "@/lib/content";

/** The round photo, cropped to the face. The hairline keeps its edge visible on a white page. */
export function Portrait({ size, className = "" }: { size: number; className?: string }) {
  const { portrait, monogram } = site.profile;
  return (
    <span
      className={`relative block flex-none overflow-hidden rounded-full bg-[#dfe2e6] shadow-[0_0_0_0.5px_rgb(0_0_0/.16)] ${className}`}
      style={{ width: size, height: size }}
    >
      {portrait ? (
        <Image src={portrait} alt="" fill sizes={`${size * 2}px`} className="scale-[1.32] object-cover object-[50%_22%]" />
      ) : (
        <span className="grid h-full place-items-center font-semibold text-[#17191c]" style={{ fontSize: size * 0.36 }}>
          {monogram}
        </span>
      )}
    </span>
  );
}
