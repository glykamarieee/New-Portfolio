import { site } from "../content";
import { questionsOn } from "./local";

export interface Topic {
  label: string;
  /** A project or an app, whose icon stands for it. */
  icon: string;
  /** What the list shows, and the full question that is sent. */
  questions: { label: string; ask: string }[];
}

const me = site.profile.firstName;
const same = (...asks: string[]) => asks.map((ask) => ({ label: ask, ask }));
/** Under the name of a project, "it" is enough. */
const SHORT = { how: "How does it work?", stack: "What is it built with?", try: "Can I try it?", hard: "What was hard about it?" };

/** Things to ask about: a list in the sidebar, or behind the plus on a phone. */
export const topics: Topic[] = [
  ...site.projects.map((p) => {
    const asks = questionsOn(p);
    return {
      label: p.title,
      icon: p.slug,
      questions: [
        { label: "What is it?", ask: `Tell me about ${p.title}` },
        ...(Object.keys(SHORT) as (keyof typeof SHORT)[]).filter((key) => asks[key]).map((key) => ({ label: SHORT[key], ask: asks[key] })),
      ],
    };
  }),
  { label: "Skills", icon: "activity", questions: same(`What is ${me} good at?`, `Which languages does ${me} use?`, `What does ${me} use for the backend?`, `What has ${me} done with AI?`, `What is ${me} learning now?`) },
  { label: "A website or app", icon: "appstore", questions: same("I need a website", "I need a mobile app", `Can ${me} design it too?`, "How much does it cost?", "How long does it take?") },
  { label: "A video", icon: "premiere", questions: same("I need a video edited", `Can ${me} film it too?`, `Which tools does ${me} edit with?`, "How much does it cost?", "How long does it take?") },
];
