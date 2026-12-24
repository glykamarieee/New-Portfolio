/** Files whose code can be watched while it runs, with a line about each. */
export const LIVE: Record<string, { name: string; note: string }> = {
  "frontend/css.css": { name: "Soap in a dispenser", note: "The waves and bubbles are this CSS. The color changes at 50% and 20%, as it does on the RestockSense dashboard." },
  "languages/javascript.js": { name: "A number that rolls", note: "Each frame covers 45% of what is left, so it starts fast and lands softly. Every bar is one frame, slowed down." },
  "frontend/gsap.ts": { name: "A button that leans in", note: "It moves 35% of the way to the pointer, then springs back." },
  "languages/kotlin.kt": { name: "How someone is moving", note: "The speed limits and the certainty are the ones in this function." },
  "mobile/react-native.tsx": { name: "The SOS ring", note: "Hold it for 5 seconds. Let go early and it empties at once. Nothing is sent from here." },
  "mobile/compose.kt": { name: "The ring on the watch", note: "Hold SOS on the watch for 3 seconds. Nothing is sent from here." },
  "languages/python.py": { name: "Distance on a globe", note: "Drag a pin. The two places go through this same formula." },
  "languages/safe-zones.sql": { name: "Inside or outside?", note: "The rule in this file decides when a guardian gets an alert." },
  "ai/isolation-forest.py": { name: "What counts as unusual", note: "A small copy of the model with the same 150 trees, trained on 220 made-up readings." },
  "languages/firmware.cpp": { name: "A scale that stays calm", note: "The thin line is what the scale reads. The green one has been through this filter." },
};
