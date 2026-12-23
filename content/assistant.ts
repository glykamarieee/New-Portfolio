// The assistant in Messages.

export const assistant = {
  /** Give it a name if you like. Blank shows as "Glyka's assistant". */
  name: "",
  /** What it says first, one bubble each. */
  greeting: ["Hi! I'm Glyka's assistant. I'm software, not Glyka.", "Ask me anything about the work, or tell me what you'd like to make."],
  /** Shown before the first question. The pictures are work, watch, video and person. */
  starters: [
    { ask: "What has Glyka built?", picture: "work" },
    { ask: "How does the SafeTrack watch send an SOS?", picture: "watch" },
    { ask: "Which tools does Glyka edit video with?", picture: "video" },
    { ask: "Is Glyka available for work?", picture: "person" },
  ],
};
