"use client";

import { useEffect, useRef, useState } from "react";
import { site } from "@/lib/content";
import { gmail, mailto, type Draft } from "@/lib/mail";
import { useMenus } from "@/lib/store/ui";
import { play } from "@/lib/sound";
import { Glyph } from "../icons/glyphs";
import { useWindow } from "../system/window-context";
import { Button, CopyButton, LinkButton } from "../ui/bits";

const KEY = "gm.draft";
const { profile, services } = site;
const hello = `Hi ${profile.firstName},\n\n`;

const starters: { label: string; draft: Draft }[] = [
  { label: "A project", draft: { subject: "A project for you", body: `${hello}I'd like help with:\n\nWho it is for:\n\nWhen I need it:\n\n` } },
  { label: "A job", draft: { subject: "A role at ", body: `${hello}We're hiring for:\n\nWhere, or remote:\n\nWhat the work involves:\n\n` } },
  { label: "A video edit", draft: { subject: "Editing a video", body: `${hello}The video is about:\n\nLength and where it will be posted:\n\nLink to the footage, if it is ready:\n\n` } },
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
  const body = useRef<HTMLTextAreaElement>(null);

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
    setSent(true);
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

  return (
    <form
      className="flex h-full flex-col bg-window"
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
      <div data-drag className="lights-gap flex h-[52px] flex-none items-center gap-2 border-b border-line bg-window-2 pr-3">
        <h2 className="min-w-0 flex-1 truncate text-base font-semibold">{draft.subject.trim() || "New Message"}</h2>
        {!empty && shell !== "phone" && (
          <Button look="quiet" onClick={clear}>
            Clear
          </Button>
        )}
        <Button look="primary" glyph="send" type="submit">
          Send
        </Button>
      </div>

      <div className="flex-none px-4">
        <Line label="To">
          <span className="selectable rounded-full bg-accent-soft px-2.5 py-0.5 text-accent-text">
            {profile.name} <span className="max-sm:hidden">&lt;{profile.email}&gt;</span>
          </span>
        </Line>
        <Line label="Subject" htmlFor="mail-subject">
          <input
            id="mail-subject"
            value={draft.subject}
            maxLength={160}
            onChange={(e) => change({ subject: e.target.value })}
            className="selectable h-full w-full bg-transparent font-medium outline-none"
          />
        </Line>
      </div>

      <div className="relative min-h-0 flex-1">
        <textarea
          ref={body}
          aria-label="Message"
          aria-invalid={Boolean(problem)}
          aria-describedby={problem ? "mail-problem" : undefined}
          value={draft.body}
          maxLength={4000}
          onChange={(e) => change({ body: e.target.value })}
          placeholder={`Write to ${profile.firstName}, or start with one of these.`}
          className="scroll selectable h-full w-full resize-none bg-transparent px-4 py-3 text-base outline-none placeholder:text-label-3"
        />
        {empty && (
          <div className="absolute left-4 top-[48px] flex flex-wrap gap-2 [[data-shell=phone]_&]:top-[72px]">
            {starters.map((s) => (
              <Button
                key={s.label}
                onClick={() => {
                  change(s.draft);
                  requestAnimationFrame(() => body.current?.focus());
                }}
              >
                {s.label}
              </Button>
            ))}
          </div>
        )}
      </div>

      <div aria-live="polite" className="flex-none">
        {problem && (
          <p id="mail-problem" className="border-t border-line px-4 py-2.5 text-bad">
            {problem}
          </p>
        )}
        {sent && (
          <div className="border-t border-line bg-window-2 px-4 py-3">
            <p className="flex items-start gap-2">
              <Glyph name="check" size={16} className="mt-px flex-none text-good" />
              <span>
                <span className="font-semibold">Your mail app has the message.</span> Press send there to finish. If nothing opened, use one of these:
              </span>
            </p>
            <div className="mt-2.5 flex flex-wrap gap-2">
              <LinkButton href={gmail(profile.email, draft)}>Open in Gmail</LinkButton>
              <CopyButton text={`To: ${profile.email}\nSubject: ${draft.subject}\n\n${draft.body}`} label="Copy message" />
              <CopyButton text={profile.email} label="Copy address" />
            </div>
          </div>
        )}
      </div>
    </form>
  );
}

function Line({ label, htmlFor, children }: { label: string; htmlFor?: string; children: React.ReactNode }) {
  return (
    <div className="flex min-h-[38px] items-center gap-2 border-b border-line [[data-shell=phone]_&]:min-h-[50px]">
      <label htmlFor={htmlFor} className="text-label-2">
        {label}:
      </label>
      {children}
    </div>
  );
}
