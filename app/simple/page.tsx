import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { EmblemTile } from "@/components/icons/app-icons";
import { Names } from "@/components/ui/names";
import { Field, Todo } from "@/components/ui/todo";
import { byType, LEVELS, projectBySlug, site, SITE_URL, stackOf, type SkillType } from "@/lib/content";
import { month } from "@/lib/dates";
import { appPath } from "@/lib/links";
import { alt as shareAlt, size as share } from "../opengraph-image";
import type { Certificate, Project, Service, TimelineEntry } from "@/content/types";

const { profile, about } = site;

const title = "Projects, experience and contact";
const description = `Everything on ${profile.name}'s portfolio on one plain page: projects, experience, education, certificates, skills and contact details.`;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/simple" },
  // Next replaces the whole block, so the picture has to be named again.
  openGraph: { type: "website", url: "/simple", siteName: profile.name, title: `${title} | ${profile.name}`, description, images: [{ url: "/opengraph-image", ...share, alt: shareAlt }] },
  twitter: { card: "summary_large_image", images: ["/opengraph-image"] },
};

const sections = [
  { id: "projects", title: "Projects", show: site.projects.length > 0 },
  { id: "experience", title: "Experience", show: site.experience.length > 0 },
  { id: "education", title: "Education", show: site.education.length > 0 },
  { id: "certificates", title: "Certificates", show: site.certificates.length > 0 },
  { id: "skills", title: "Skills", show: site.skills.length > 0 },
  { id: "services", title: "Services", show: site.services.length > 0 },
  { id: "about", title: "About", show: true },
  { id: "contact", title: "Contact", show: true },
].filter((s) => s.show);

const link = "text-accent-text underline decoration-1 underline-offset-[3px] hover:decoration-2";
const away = { target: "_blank", rel: "noreferrer" };

export default function SimpleView() {
  return (
    <div data-simple className="mx-auto max-w-[1040px] px-5 pb-16 pt-8 text-lg leading-[1.6] sm:px-8 sm:pt-14">
      <a href="#projects" className="absolute left-4 top-3 -translate-y-20 rounded-[8px] bg-accent px-4 py-2 text-base font-medium text-white focus:translate-y-0">
        Skip to projects
      </a>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(person()).replace(/</g, "\\u003c") }} />

      <header className="flex flex-col-reverse items-start justify-between gap-x-12 gap-y-6 sm:flex-row">
        <div>
          <h1 className="text-[36px] font-semibold leading-[1.08] tracking-[-0.03em] sm:text-[46px]">{profile.name}</h1>
          <p className="mt-2 text-xl text-label-2">
            {[profile.role, profile.availability].filter(Boolean).join(". ")}
          </p>
          <p className="mt-5 max-w-[62ch]">{about.shortBio}</p>
          <div data-screen className="mt-6 flex flex-wrap gap-2.5">
            <Action href={`mailto:${profile.email}`} primary>
              Email {profile.firstName}
            </Action>
            {site.hasResume && <Action href={profile.resume}>Resume (PDF)</Action>}
            {profile.socials.filter((s) => s.label === "GitHub" && s.url).map((s) => <Action key={s.url} href={s.url}>GitHub</Action>)}
            <Action href="/">Open the desktop version</Action>
          </div>
        </div>
        <Image src={profile.portrait} alt={profile.portraitAlt} width={132} height={155} preload sizes="132px" className="h-[104px] w-[88px] flex-none rounded-[12px] object-cover sm:h-[155px] sm:w-[132px]" />
      </header>

      <nav aria-label="On this page" data-screen className="mt-8 border-y border-line py-1.5">
        <ul className="flex flex-wrap gap-x-5">
          {sections.map((s) => (
            <li key={s.id}>
              <a href={`#${s.id}`} className={`inline-flex min-h-[40px] items-center text-base ${link}`}>
                {s.title}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <main>
        <Section id="projects">
          <div className="space-y-14">{site.projects.map((p) => <ProjectEntry key={p.slug} project={p} />)}</div>
        </Section>

        <Section id="experience">
          <div className="space-y-8">{site.experience.map((e, i) => <Entry key={i} entry={e} />)}</div>
        </Section>

        <Section id="education">
          <div className="space-y-8">
            {site.education.map((e, i) => (
              <Entry key={i} entry={e} more={e.honors} />
            ))}
          </div>
        </Section>

        <Section id="certificates">
          <ul className="divide-y divide-line">{site.certificates.map((c) => <CertificateEntry key={c.id} certificate={c} />)}</ul>
        </Section>

        <Section id="skills">
          <div className="mb-8 max-w-[66ch] space-y-3">
            {[5, 4, 3].map((level) => ({ level, names: site.skills.filter((s) => s.level === level).map((s) => s.name) })).filter((l) => l.names.length > 0).map(({ level, names }) => (
              <p key={level}>
                <span className="font-semibold">{LEVELS[level]} with</span> {names.join(", ")}.
              </p>
            ))}
          </div>
          <Stack types={byType(site.skills)} headings />
        </Section>

        <Section id="services">
          <div className="space-y-8">{site.services.map((s) => <ServiceEntry key={s.id} service={s} />)}</div>
        </Section>

        <Section id="about">
          <div className="max-w-[66ch] space-y-4">
            {about.longBio.map((text) => (
              <p key={text}>{text}</p>
            ))}
          </div>
          <dl className="mt-8 grid gap-6 sm:grid-cols-3">
            {about.values.map((v) => (
              <div key={v.title}>
                <dt className="font-semibold">{v.title}</dt>
                <dd className="text-label-2">{v.body}</dd>
              </div>
            ))}
          </dl>
          {site.learning.some((l) => !l.done) && (
            <>
              <h3 className="mt-8 text-xl font-semibold">Learning now</h3>
              <p className="mt-1">{site.learning.filter((l) => !l.done && l.title).map((l) => l.title).join(", ")}</p>
            </>
          )}
          {about.funFacts.length > 0 && (
            <>
              <h3 className="mt-8 text-xl font-semibold">Also true</h3>
              <Points items={about.funFacts} />
            </>
          )}
        </Section>

        <Section id="contact">
          <dl className="grid max-w-[640px] gap-x-8 gap-y-2.5 sm:grid-cols-[150px_1fr]">
            <Row label="Email">
              <a href={`mailto:${profile.email}`} className={link}>
                {profile.email}
              </a>
            </Row>
            {profile.socials.map((s) => (
              <Row key={s.label} label={s.label}>
                {s.url ? (
                  <a href={s.url} className={link} {...away}>
                    {s.handle}
                  </a>
                ) : (
                  <Todo file="content/profile.ts">{s.label} link</Todo>
                )}
              </Row>
            ))}
            <Row label="Location">
              {profile.city}, {profile.country}
            </Row>
            <Row label="Availability">
              <Field value={[profile.availability, profile.remote, profile.relocation].filter(Boolean).join(". ")} todo="Availability" file="content/profile.ts" />
            </Row>
            {profile.bookingUrl && (
              <Row label="Calls">
                <a href={profile.bookingUrl} className={link} {...away}>
                  Book a time
                </a>
              </Row>
            )}
          </dl>
        </Section>
      </main>
    </div>
  );
}

/** The heading keeps its place on the left while its section scrolls by. */
function Section({ id, children }: { id: string; children: ReactNode }) {
  const section = sections.find((s) => s.id === id);
  if (!section) return null;
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-4 border-t border-line pb-12 pt-9 first:border-t-0 lg:grid lg:grid-cols-[190px_1fr] lg:gap-x-10">
      <h2 id={`${id}-title`} className="mb-5 text-2xl font-semibold tracking-[-0.018em] lg:sticky lg:top-8 lg:self-start">
        {section.title}
      </h2>
      <div className="min-w-0">{children}</div>
    </section>
  );
}

function Action({ href, primary, children }: { href: string; primary?: boolean; children: ReactNode }) {
  const look = `inline-flex min-h-[44px] items-center rounded-[9px] px-4 text-base font-medium ${primary ? "bg-accent text-white hover:brightness-110" : "shadow-control bg-window hover:bg-window-2"}`;
  if (href === "/") return <Link href="/" prefetch={false} className={look}>{children}</Link>;
  return (
    <a href={href} className={look} {...(href.startsWith("mailto:") ? {} : away)}>
      {children}
    </a>
  );
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="contents">
      <dt className="text-label-2 max-sm:mt-2">{label}</dt>
      <dd className="break-words">{children}</dd>
    </div>
  );
}

function Points({ items }: { items: string[] }) {
  return (
    <ul className="mt-2 list-disc space-y-1 pl-5 marker:text-label-3">
      {items.map((text) => (
        <li key={text}>{text}</li>
      ))}
    </ul>
  );
}

function ProjectEntry({ project: p }: { project: Project }) {
  if (!p.title) return <Todo file="content/projects.ts">Project title</Todo>;
  const stack = stackOf(p.slug);
  return (
    <article id={p.slug} aria-labelledby={`${p.slug}-title`} className="scroll-mt-6">
      <div className="flex items-center gap-4">
        <EmblemTile emblem={p.emblem} color={p.color.base} size={52} />
        <div>
          <h3 id={`${p.slug}-title`} className="text-2xl font-semibold tracking-[-0.018em]">
            {p.title}
          </h3>
          <p className="text-label-2">{p.tagline}</p>
        </div>
      </div>
      <p className="mt-4 text-base text-label-2">
        {p.role}, {p.year}. Built with {p.stack.join(", ")}.
      </p>
      <p className="mt-3 max-w-[66ch]">{p.problem}</p>
      <p className="mt-3 max-w-[66ch]">{p.outcome}</p>
      {p.flow.length > 0 && (
        <>
          <h4 className="mt-5 font-semibold">How it works</h4>
          <ol className="mt-1.5 list-decimal space-y-1 pl-6 marker:text-label-2">
            {p.flow.map((f) => (
              <li key={f.step} className="max-w-[64ch] pl-1">
                {f.step}. <span className="text-label-2">{f.detail}</span>
              </li>
            ))}
          </ol>
        </>
      )}
      {p.sections.map((s) => (
        <div key={s.heading}>
          <h4 className="mt-5 font-semibold">{s.heading}</h4>
          <p className="mt-1 max-w-[66ch]">{s.body}</p>
        </div>
      ))}
      {stack.length > 0 && (
        <>
          <h4 className="mb-2 mt-5 font-semibold">Tech stack</h4>
          <Stack types={stack} />
        </>
      )}
      {p.images.length > 0 && (
        <div className="mt-6 flex flex-wrap items-start gap-5">
          {p.images.map((image) => {
            const tall = image.height > image.width;
            return (
              <figure key={image.src} className={tall ? "w-[150px]" : "w-full sm:w-[340px]"}>
                <Image src={image.src} alt={image.alt} width={image.width} height={image.height} sizes={tall ? "150px" : "(min-width: 640px) 340px, 92vw"} className="h-auto w-full rounded-[8px] border border-line" />
                <figcaption className="mt-1.5 text-base leading-snug text-label-2">{image.caption}</figcaption>
              </figure>
            );
          })}
        </div>
      )}
      <ul data-links className="mt-4 flex flex-wrap gap-x-6 gap-y-1">
        {p.live && (
          <li>
            <a href={p.live} className={link} {...away}>
              Open {p.title}
            </a>
          </li>
        )}
        {p.downloads?.map((d) => (
          <li key={d.device}>
            <a href={d.url} className={link} {...away}>
              {d.name} (APK, {d.size})
            </a>
          </li>
        ))}
        {p.code && (
          <li>
            <a href={p.code} className={link} {...away}>
              Code for {p.title}
            </a>
          </li>
        )}
        <li data-screen>
          <Link href={appPath("safari", { project: p.slug })} prefetch={false} className={link}>
            See it on the desktop
          </Link>
        </li>
      </ul>
    </article>
  );
}

function Entry({ entry: e, more = [] }: { entry: TimelineEntry; more?: string[] }) {
  if (!e.organization) return <p><Todo file="content/experience.ts">Add an entry</Todo></p>;
  return (
    <div>
      <h3 className="text-xl font-semibold">{e.role}</h3>
      <p>{e.organization}</p>
      <p className="text-base text-label-2">
        {e.dates}
        {e.location && `, ${e.location}`}
      </p>
      <Points items={[...e.points, ...more]} />
    </div>
  );
}

function CertificateEntry({ certificate: c }: { certificate: Certificate }) {
  return (
    <li className="py-4 first:pt-0 last:pb-0">
      <h3 className="font-semibold">{c.title}</h3>
      <p className="text-base text-label-2">
        {c.issuer}, {month(c.date)}
      </p>
      <p>{c.detail}</p>
      <p data-screen>
        {(c.url || c.image) && (
          <a href={c.url || c.image} className={link} {...away}>
            View the certificate<span className="sr-only">: {c.title}</span>
          </a>
        )}
      </p>
    </li>
  );
}

/** Names by type. With `headings`, each heading inside a type gets a line of its own. */
function Stack({ types, headings }: { types: SkillType[]; headings?: boolean }) {
  return (
    <dl className="space-y-4">
      {types.map(({ category, skills, groups }) => (
        <div key={category} className="sm:grid sm:grid-cols-[210px_1fr] sm:gap-x-6">
          <dt className={headings ? "font-semibold" : "text-label-2"}>{category}</dt>
          {headings && groups.length > 1 ? (
            <dd className="space-y-1">
              {groups.map(({ name, skills: list }) => (
                <p key={name}>
                  <span className="text-label-2">{name}:</span> <Names list={list} />
                </p>
              ))}
            </dd>
          ) : (
            <dd>
              <Names list={skills} />
            </dd>
          )}
        </div>
      ))}
    </dl>
  );
}

function ServiceEntry({ service: s }: { service: Service }) {
  const proof = s.proof.map(projectBySlug).filter((p) => p !== undefined);
  return (
    <div>
      <h3 className="text-xl font-semibold">{s.name}</h3>
      <p className="mt-1 max-w-[66ch]">{s.description}</p>
      <Points items={s.includes} />
      {proof.length > 0 && (
        <p className="mt-2">
          See{" "}
          {proof.map((p, i) => (
            <span key={p.slug}>
              {i > 0 && (i === proof.length - 1 ? " and " : ", ")}
              <a href={`#${p.slug}`} className={link}>
                {p.title}
              </a>
            </span>
          ))}
          .
        </p>
      )}
    </div>
  );
}

/** The same facts for search engines. */
function person() {
  const school = site.education.find((e) => e.organization);
  return {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    url: `${SITE_URL}/simple`,
    mainEntity: {
      "@type": "Person",
      name: profile.name,
      jobTitle: profile.role,
      description: about.shortBio,
      url: SITE_URL,
      image: `${SITE_URL}${profile.portrait}`,
      address: { "@type": "PostalAddress", addressLocality: profile.city, addressCountry: profile.country },
      affiliation: school && { "@type": "CollegeOrUniversity", name: school.organization },
      knowsAbout: site.skills.filter((s) => s.level >= 3 || s.file?.snippet).map((s) => s.name),
      award: site.certificates.map((c) => `${c.title}, ${c.issuer}`),
      sameAs: profile.socials.map((s) => s.url).filter(Boolean),
    },
  };
}
