import type { Album, VideoEdit } from "./types";

// Photos app. Each album is a sidebar entry. Files go in /public/media.
// `color` is what the album's moving header is painted with.
export const albums: Album[] = [
  {
    name: "Portraits",
    color: "#1d5c46",
    photos: [
      {
        src: "/media/portraits/portrait.webp",
        alt: "Portrait of Glyka Marie Amahan, smiling, in a black blazer",
        caption: "Portrait",
        width: 1020,
        height: 1200,
      },
    ],
  },
  {
    name: "Behind the scenes",
    color: "#141b26",
    photos: [
      {
        src: "/media/portraits/with-camera.webp",
        alt: "Glyka outdoors at dusk, holding a camera on a grip and making a call-me sign",
        caption: "Filming at dusk",
        width: 1020,
        height: 1200,
      },
    ],
  },
  {
    name: "SafeTrack",
    color: "#12572f",
    photos: [
      {
        src: "/media/projects/safetrack-home.webp",
        alt: "SafeTrack home screen: Mia Santos is safe at school",
        caption: "Guardian home",
        width: 780,
        height: 1688,
      },
      {
        src: "/media/projects/safetrack-location.webp",
        alt: "SafeTrack map with a child's place and the safe zones around it",
        caption: "Live location",
        width: 780,
        height: 1688,
      },
      {
        src: "/media/projects/safetrack-sos.webp",
        alt: "SafeTrack home screen while an SOS is active",
        caption: "SOS on the guardian's phone",
        width: 780,
        height: 1688,
      },
      {
        src: "/media/projects/safetrack-history-dark.webp",
        alt: "SafeTrack movement history in dark mode",
        caption: "A day of movement, dark mode",
        width: 780,
        height: 1688,
      },
      {
        src: "/media/projects/safetrack-zones.webp",
        alt: "SafeTrack list of safe zones",
        caption: "Safe zones",
        width: 780,
        height: 1688,
      },
      {
        src: "/media/projects/safetrack-child.webp",
        alt: "SafeTrack as the child sees it",
        caption: "The child's side",
        width: 780,
        height: 1688,
      },
    ],
  },
  {
    name: "NÚU Cafe",
    color: "#c99a62",
    photos: [
      {
        src: "/media/projects/cafe-hall.webp",
        alt: "The first screen of the NÚU Cafe website, a bamboo hall at sunset",
        caption: "The door",
        width: 1600,
        height: 1000,
      },
      {
        src: "/media/projects/cafe-tray.webp",
        alt: "Four pastries on a wooden tray, under the counter they came from",
        caption: "Take a tray",
        width: 1600,
        height: 1000,
      },
      {
        src: "/media/projects/cafe-seats.webp",
        alt: "A round table with four rattan chairs under the bamboo",
        caption: "Under the columns",
        width: 1600,
        height: 1000,
      },
      {
        src: "/media/projects/cafe-day.webp",
        alt: "The hall at 9PM with every column lit",
        caption: "9PM",
        width: 1600,
        height: 1000,
      },
      {
        src: "/media/projects/cafe-menu.webp",
        alt: "The menu, with four dishes as 3D plates",
        caption: "The menu",
        width: 1600,
        height: 1000,
      },
      {
        src: "/media/projects/cafe-phone-hall.webp",
        alt: "The NÚU Cafe website on a phone",
        caption: "On a phone",
        width: 780,
        height: 1688,
      },
    ],
  },
  {
    name: "QueueAI",
    color: "#1f3a5f",
    photos: [
      {
        src: "/media/projects/queueai-home.webp",
        alt: "QueueAI home page beside an example ticket",
        caption: "Take a number",
        width: 1600,
        height: 1000,
      },
      {
        src: "/media/projects/queueai-branch.webp",
        alt: "A QueueAI branch with two services to join",
        caption: "A branch and its services",
        width: 1600,
        height: 1000,
      },
      {
        src: "/media/projects/queueai-signup.webp",
        alt: "The QueueAI sign-up form, shaped like a ticket",
        caption: "Sign up, on a ticket",
        width: 1600,
        height: 1000,
      },
      {
        src: "/media/projects/queueai-phone.webp",
        alt: "QueueAI on a phone",
        caption: "On a phone",
        width: 780,
        height: 1688,
      },
    ],
  },
  {
    name: "RestockSense",
    color: "#d3ddd3",
    photos: [
      {
        src: "/media/projects/restocksense-detail.webp",
        alt: "RestockSense showing one soap dispenser at 67 percent",
        caption: "One dispenser, live",
        width: 1600,
        height: 1000,
      },
      {
        src: "/media/projects/restocksense-fleet.webp",
        alt: "RestockSense showing every dispenser at once",
        caption: "Every dispenser",
        width: 1600,
        height: 1000,
      },
      {
        src: "/media/projects/restocksense-alerts.webp",
        alt: "RestockSense list of refill alerts",
        caption: "What to refill first",
        width: 1600,
        height: 1000,
      },
      {
        src: "/media/projects/restocksense-calibrate.webp",
        alt: "RestockSense setup page in three steps",
        caption: "Setting up a scale",
        width: 1600,
        height: 1000,
      },
      {
        src: "/media/projects/restocksense-phone.webp",
        alt: "RestockSense on a phone",
        caption: "On a phone",
        width: 780,
        height: 1688,
      },
    ],
  },
];

// Premiere Pro. One block per edit. The app stays hidden on the live site until
// the first block has a title and a video.
//
// Example clip:
// { track: "V1", start: 0, end: 3.2, kind: "cut", label: "Cold open",
//   note: "Opens on the reaction, then cuts back to show why." }
export const videoEdits: VideoEdit[] = [
  {
    id: "edit-1",
    title: "",
    year: "",
    src: "", // e.g. "/media/video/my-edit.mp4" (H.264 MP4 plays everywhere)
    poster: "",
    duration: 0,
    fps: 30,
    software: [],
    summary: "",
    clips: [],
    before: "", // same frame before grading
    after: "", // and after
  },
];
