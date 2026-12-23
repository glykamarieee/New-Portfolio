import Image from "next/image";
import type { Project } from "@/content/types";
import { openApp } from "@/lib/actions";
import { actions } from "@/lib/assistant/actions";
import type { AppId } from "@/lib/apps";
import { projectBySlug, site } from "@/lib/content";
import { AppIcon } from "../../icons/app-icons";
import { hasProjectIcon, ProjectIcon } from "../../icons/project-icon";
import { Button } from "../../ui/bits";
import { Portrait } from "../../ui/portrait";
import { Swipe } from "../../ui/swipe";

const { profile } = site;

/** The icon of a project or an app, whichever the name belongs to. */
export function Mark({ icon, size }: { icon: string; size: number }) {
  return hasProjectIcon(icon) ? <ProjectIcon slug={icon} size={size} /> : <AppIcon id={icon as AppId} size={size} />;
}

const card = "overflow-hidden rounded-[18px] bg-white text-left text-[#1d1d1f] shadow-[0_0_0_.5px_rgb(0_0_0/.1),0_1px_2px_rgb(0_0_0/.06),0_8px_20px_-10px_rgb(0_0_0/.25)] dark:bg-[#26292b] dark:text-[#f2f2f4]";

/** What a reply points to, shown the way a link is shown in a chat: with a picture of it. */
export function Cards({ codes }: { codes: string[] }) {
  const projects = codes.flatMap((code) => (code.startsWith("project:") ? (projectBySlug(code.slice(8)) ?? []) : []));
  const person = codes[0] === "mail" && codes.includes("contacts");
  const resume = codes.includes("resume");
  const rest = codes.filter((code) => !code.startsWith("project:") && code !== "resume" && !(person && (code === "mail" || code === "contacts")));
  if (!codes.some((code) => actions.has(code))) return null;
  return (
    <div className="mt-2 space-y-2">
      {projects.length === 1 && <ProjectCard project={projects[0]} />}
      {projects.length > 1 && (
        <Swipe label="Projects" className="-mx-4" row="gap-2.5 px-4 pb-3" middle="86px">
          {projects.map((p) => (
            <li key={p.slug} className="flex-none">
              <ProjectCard project={p} />
            </li>
          ))}
        </Swipe>
      )}
      {person && <PersonCard />}
      {resume && <ResumeCard />}
      {rest.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {rest.map((code) => {
            const a = actions.get(code);
            return a && (
              <Button key={code} onClick={(e) => openApp(a.app, a.params, e.currentTarget)} className="!pl-1.5">
                <AppIcon id={a.app} size={20} />
                {a.label}
              </Button>
            );
          })}
        </div>
      )}
    </div>
  );
}

function ProjectCard({ project: p }: { project: Project }) {
  return (
    <button type="button" onClick={(e) => openApp("safari", { project: p.slug }, e.currentTarget)} className={`group/card block w-[250px] ${card}`}>
      <span className="relative block h-[142px] overflow-hidden" style={{ background: p.color.base }}>
        <Shot project={p} />
        <span className="absolute inset-0 shadow-[inset_0_-.5px_0_rgb(0_0_0/.12)]" />
      </span>
      <span className="flex items-center gap-2.5 px-3 py-2.5">
        <ProjectIcon slug={p.slug} size={34} />
        <span className="min-w-0 flex-1 leading-tight">
          <span className="block truncate font-semibold">{p.title}</span>
          <span className="mt-0.5 line-clamp-2 block text-xs text-[#5b5c61] dark:text-[#b4b6bb]">{p.tagline}</span>
        </span>
      </span>
    </button>
  );
}

const lift = "transition-transform duration-500 ease-out group-hover/card:-translate-y-1.5";

/** The real screens, framed by the kind of screen they are. */
function Shot({ project: { images, slug } }: { project: Project }) {
  const [one, two] = images;
  if (!one?.src) return <span className="absolute inset-0 grid place-items-center"><ProjectIcon slug={slug} size={72} /></span>;
  if (one.width === one.height)
    return (
      <span className={`absolute inset-x-0 top-[17px] mx-auto block size-[108px] ${lift}`}>
        <span className="absolute inset-x-[24px] -inset-y-[44px] rounded-[10px] bg-[#1f4433] shadow-[inset_0_0_0_.5px_rgb(255_255_255/.12)]" />
        <span className="absolute inset-0 rounded-full bg-[#0c0f0e] shadow-[inset_0_0_0_1.5px_rgb(255_255_255/.22),0_8px_18px_-6px_rgb(0_0_0/.7)]" />
        <Image src={one.src} alt="" width={96} height={96} className="absolute left-[6px] top-[6px] size-[96px] rounded-full" />
      </span>
    );
  if (one.height > one.width)
    return (
      <>
        {[two ?? one, one].map((image, i) => (
          <span key={i} className={`absolute block w-[84px] rounded-[16px] bg-[#0c0f0e] p-[3px] shadow-[0_0_0_.5px_rgb(255_255_255/.25),0_10px_24px_-6px_rgb(0_0_0/.55)] ${lift} ${i ? "left-[52px] top-[20px] -rotate-[5deg]" : "left-[118px] top-[34px] rotate-[7deg] delay-75"}`}>
            <Image src={image.src} alt="" width={78} height={169} className="block h-auto w-full rounded-[13px]" />
          </span>
        ))}
      </>
    );
  return (
    <span className={`absolute left-[22px] top-[22px] block w-[236px] overflow-hidden rounded-[9px] bg-[#ececea] shadow-[0_0_0_.5px_rgb(0_0_0/.22),0_14px_28px_-8px_rgb(0_0_0/.45)] ${lift}`}>
      <span className="flex h-[13px] items-center gap-[3.5px] pl-[7px]">
        {["#ff5f57", "#febc2e", "#28c840"].map((c) => <i key={c} className="size-[5px] rounded-full" style={{ background: c }} />)}
      </span>
      <Image src={one.src} alt="" width={236} height={148} className="block h-auto w-full" />
    </span>
  );
}

function PersonCard() {
  return (
    <div className={`w-[270px] p-3.5 ${card}`}>
      <div className="flex items-center gap-3">
        <Portrait size={52} />
        <p className="min-w-0 leading-tight">
          <span className="block font-semibold">{profile.name}</span>
          <span className="mt-0.5 block text-xs text-[#5b5c61] dark:text-[#b4b6bb]">{profile.role}</span>
        </p>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <Button look="primary" glyph="compose" className="!px-2" onClick={(e) => openApp("mail", undefined, e.currentTarget)}>Write</Button>
        <Button glyph="person" className="!px-2" onClick={(e) => openApp("contacts", undefined, e.currentTarget)}>All links</Button>
      </div>
    </div>
  );
}

function ResumeCard() {
  return (
    <button type="button" onClick={(e) => openApp("preview", undefined, e.currentTarget)} className={`group/card flex w-[250px] items-stretch ${card}`}>
      <span className="relative w-[84px] flex-none overflow-hidden bg-[#dfe3e8] dark:bg-[#3a3f44]">
        <span className={`absolute left-[14px] top-[14px] block h-[90px] w-[62px] rounded-[2px] bg-white p-[7px] shadow-[0_0_0_.5px_rgb(0_0_0/.12),0_6px_14px_-4px_rgb(0_0_0/.35)] ${lift}`}>
          <i className="block h-[4px] w-[30px] rounded-full bg-[#1d1d1f]" />
          <i className="mt-[3px] block h-[2px] w-[22px] rounded-full bg-[#9aa0a8]" />
          {[46, 40, 44, 30, 46, 42, 36, 44].map((w, i) => <i key={i} className={`block h-[1.5px] rounded-full bg-[#c3c8cf] ${i % 4 ? "mt-[3px]" : "mt-[6px]"}`} style={{ width: w }} />)}
        </span>
      </span>
      <span className="min-w-0 flex-1 px-3 py-4 leading-tight">
        <span className="block font-semibold">Resume</span>
        <span className="mt-0.5 block text-xs text-[#5b5c61] dark:text-[#b4b6bb]">PDF. Opens in Preview, where you can print or download it.</span>
      </span>
    </button>
  );
}
