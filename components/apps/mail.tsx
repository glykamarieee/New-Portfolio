"use client";

import { useEffect, useRef, useState } from "react";
import { site } from "@/lib/content";
import { gmail, mailto, type Draft } from "@/lib/mail";
import { useMenus } from "@/lib/store/ui";
import { useCalm } from "@/lib/hooks";
import { play } from "@/lib/sound";
import { Glyph } from "../icons/glyphs";
import { useSize, useWindow } from "../system/window-context";
import { Button, CopyButton, LinkButton } from "../ui/bits";
import { Front, Sending, today } from "./mail/envelope";
import { Stamp, STAMPS, type StampId } from "./mail/stamps";

const KEY = "gm.draft";
const { profile, services } = site;
const hello = `Hi ${profile.firstName},\n\n`;

const starters: { label: string; about: string; draft: Draft }[] = [
  { label: "A project", about: "What it is, who it is for, and when", draft: { subject: "A project for you", body: `${hello}I'd like help with:\n\nWho it is for:\n\nWhen I need it:\n\n` } },
  { label: "A job", about: "The role, the place and the work", draft: { subject: "A role at ", body: `${hello}We're hiring for:\n\nWhere, or remote:\n\nWhat the work involves:\n\n` } },
  { label: "A video edit", about: "The footage, the length and the deadline", draft: { subject: "Editing a video", body: `${hello}The video is about:\n\nLength and where it will be posted:\n\nLink to the footage, if it is ready:\n\n` } },
];

function forService(id: string | undefined): Draft | null {
  const service = services.find((s) => s.id === id);
  return service ? { subject: service.name, body: `${hello}I'd like to ask about ${service.name.toLowerCase()}.\n\nWhat I need:\n\nWhen I need it:\n\n` } : null;
}

function load(): Draft {
  try {
    const saved = JSON.parse(sessionStorage.getItem(KEY) ?? "");
    if (typeof saved.subject === "string" && typeof saved.body === "string") return saved;
  } catch {}
  return { subject: "", body: "" };
}

export default function Mail() {
  const { id, params, setTitle, shell } = useWindow();
  const [service, setService] = useState(params.item);
  const [draft, setDraft] = useState<Draft>(() => forService(params.item) ?? load());
  const [problem, setProblem] = useState("");
  const [sent, setSent] = useState(false);
  const [flying, setFlying] = useState(false);
  const [stamp, setStamp] = useState<StampId>("bridge");
  const body = useRef<HTMLTextAreaElement>(null);
  const box = useRef<HTMLFormElement>(null);
  const { w, h } = useSize(box);
  const wide = w >= 720 && h >= 420;
  const calm = useCalm();

  // "Get" in the App Store while this window is already open.
  if (params.item !== service) {
    setService(params.item);
    const next = forService(params.item);
    if (next) {
      setDraft(next);
      setSent(false);
    }
  }

  useEffect(() => sessionStorage.setItem(KEY, JSON.stringify(draft)), [draft]);
  useEffect(() => setTitle(draft.subject.trim() || "New Message"), [draft.subject, setTitle]);

  const change = (part: Partial<Draft>) => {
    setDraft((d) => ({ ...d, ...part }));
    setProblem("");
    setSent(false);
  };

  const send = () => {
    if (!draft.body.trim()) {
      setProblem("Write a message first.");
      body.current?.focus();
      return;
    }
    play("send");
    if (calm) setSent(true);
    else setFlying(true);
    window.location.href = mailto(profile.email, draft);
  };
  const clear = () => change({ subject: "", body: "" });

  useMenus(
    id,
    () => [
      { title: "Message", items: [{ label: "Send", run: send }, { label: "Clear Draft", disabled: !draft.subject && !draft.body, run: clear }] },
      { title: "Start With", items: starters.map((s) => ({ label: s.label, run: () => change(s.draft) })) },
    ],
    [draft],
  );

  const empty = !draft.subject.trim() && !draft.body.trim();

  const begin = (next: Draft) => {
    change(next);
    requestAnimationFrame(() => body.current?.focus());
  };
  const next = () => setStamp((was) => STAMPS[(STAMPS.findIndex((s) => s.id === was) + 1) % STAMPS.length].id);
  const about = draft.subject.trim() || "Your subject goes here";
  const result = sent && (
    <div className={wide ? "" : "border-t border-line bg-window px-4 py-3"}>
      <p className="flex items-start gap-2">
        <Glyph name="check" size={16} className="mt-px flex-none text-good" />
        <span>
          <span className="font-semibold">Your mail app has the letter.</span> Press send there to finish. If nothing opened, use one of these:
        </span>
      </p>
      <div className="mt-2.5 flex flex-wrap gap-2">
        <LinkButton href={gmail(profile.email, draft)}>Open in Gmail</LinkButton>
        <CopyButton text={`To: ${profile.email}\nSubject: ${draft.subject}\n\n${draft.body}`} label="Copy letter" />
        <CopyButton text={profile.email} label="Copy address" />
      </div>
    </div>
  );

  return (
    <form
      ref={box}
      className="relative flex h-full flex-col bg-[light-dark(#dbe3e2,#1b2124)]"
      onSubmit={(e) => {
        e.preventDefault();
        send();
      }}
      onKeyDown={(e) => {
        if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
          e.preventDefault();
          send();
        }
      }}
    >
      {shell === "phone" && <div aria-hidden="true" className="fixed inset-0 -z-10 bg-[light-dark(#dbe3e2,#1b2124)]" />}
      <div inert={flying} className="contents">
        <div data-drag className="lights-gap flex h-[52px] flex-none items-center gap-2 pr-3">
          <h2 className="min-w-0 flex-1 truncate text-base font-semibold">{draft.subject.trim() || "New letter"}</h2>
          {!empty && shell !== "phone" && (
            <Button look="quiet" onClick={clear}>
              Clear
            </Button>
          )}
          <Button look="primary" glyph="send" type="submit">
            Send
          </Button>
        </div>

        <div className="flex min-h-0 flex-1 gap-6 px-6 pb-6 pt-1 phone:px-0 phone:pb-0">
          <div data-paper="light" className="relative flex min-w-0 flex-1 flex-col overflow-hidden rounded-[4px] bg-[#fffdf7] text-[#1f262d] shadow-[0_1px_1px_rgb(20_30_40/.18),0_18px_36px_-16px_rgb(20_30_40/.45)] phone:rounded-b-none">
            <div className="flex flex-none items-start gap-3 border-b border-[#e7e0cf] px-7 pb-3 pt-5 phone:px-5 phone:pt-4">
              <div className="min-w-0 flex-1">
                <p className="selectable truncate text-sm text-[#55606a]">
                  To <span className="font-medium text-[#1f262d]">{profile.name}</span>, {profile.email}
                </p>
                <label htmlFor="mail-subject" className="sr-only">
                  Subject
                </label>
                <input
                  id="mail-subject"
                  value={draft.subject}
                  maxLength={160}
                  onChange={(e) => change({ subject: e.target.value })}
                  placeholder="Subject"
                  className="selectable mt-1 h-[38px] w-full bg-transparent text-2xl font-semibold tracking-[-0.015em] outline-none placeholder:text-[#747d85] phone:h-[44px]"
                />
              </div>
              {!wide && (
                <button type="button" onClick={next} aria-label={`Stamp: ${STAMPS.find((s) => s.id === stamp)?.name}. Use another one`} className="-mr-1 flex-none rounded-[4px] transition-transform hover:-rotate-3 active:scale-95">
                  <Stamp id={stamp} width={50} />
                </button>
              )}
            </div>
            <div className="relative min-h-0 flex-1">
              <textarea
                ref={body}
                aria-label="Letter"
                aria-invalid={Boolean(problem)}
                aria-describedby={problem ? "mail-problem" : undefined}
                value={draft.body}
                maxLength={4000}
                onChange={(e) => change({ body: e.target.value })}
                placeholder={wide ? `Write to ${profile.firstName}` : w < 370 ? "Write, or start with these" : `Write to ${profile.firstName}, or start with one of these`}
                className="scroll selectable ruled h-full w-full resize-none px-7 pb-4 pt-[14px] text-[17px] leading-[32px] outline-none placeholder:text-[#747d85] phone:px-5"
              />
              {empty && !wide && (
                <div className="absolute left-5 top-[58px] flex flex-wrap gap-2 phone:top-[62px]">
                  {starters.map((s) => (
                    <Button key={s.label} onClick={() => begin(s.draft)}>
                      {s.label}
                    </Button>
                  ))}
                </div>
              )}
            </div>
            <p aria-live="polite" id="mail-problem" className={problem ? "flex-none border-t border-[#e7e0cf] px-7 py-2.5 font-medium text-[#b3261e] phone:px-5" : "sr-only"}>
              {problem}
            </p>
          </div>

          {wide && (
            <div className="flex w-[292px] flex-none flex-col">
              <div aria-hidden="true" className="h-[184px]">
                <Front about={about} stamp={stamp} posted={sent ? today() : undefined} />
              </div>
              <fieldset className="mt-5">
                <legend className="text-sm font-semibold">Pick a stamp from Cebu</legend>
                <div className="mt-2 grid grid-cols-4 gap-2">
                  {STAMPS.map((s) => (
                    <label key={s.id} className="group relative grid cursor-pointer place-items-center rounded-[8px] py-2 outline-accent transition-colors hover:bg-fill has-checked:bg-fill-2 has-focus-visible:outline-2">
                      <input type="radio" name="stamp" value={s.id} checked={stamp === s.id} onChange={() => setStamp(s.id)} className="sr-only" />
                      <Stamp id={s.id} width={46} className="transition-transform duration-200 group-hover:-translate-y-0.5 group-has-checked:-rotate-3" />
                      <span className="sr-only">{s.name}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
              <div aria-live="polite" className="mt-5 min-h-0 flex-1">
                {result || (
                  <>
                    <h3 className="text-sm font-semibold">Start with</h3>
                    <ul className="mt-1.5 divide-y divide-line border-y border-line">
                      {starters.map((s) => (
                        <li key={s.label}>
                          <button type="button" onClick={() => begin(s.draft)} className="group flex w-full items-center gap-2 py-2 text-left">
                            <span className="min-w-0 flex-1">
                              <span className="block font-medium group-hover:underline">{s.label}</span>
                              <span className="block truncate text-xs text-label-2">{s.about}</span>
                            </span>
                            <Glyph name="right" size={14} className="flex-none text-label-3 transition-transform group-hover:translate-x-0.5" />
                          </button>
                        </li>
                      ))}
                    </ul>
                  </>
                )}
              </div>
            </div>
          )}
        </div>
        {!wide && (
          <div aria-live="polite" className="flex-none">
            {result}
          </div>
        )}
      </div>
      {flying && (
        <Sending
          about={about}
          stamp={stamp}
          onDone={() => {
            setFlying(false);
            setSent(true);
          }}
        />
      )}
    </form>
  );
}
