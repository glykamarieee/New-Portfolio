import type { Education, Experience } from "./types";

// Most recent first. A block with a blank organization is a slot to fill in:
// it is marked [TODO] while you work and left out of the live site.

export const experience: Experience[] = [
  {
    organization: "CCS-CARES, University of Cebu - Lapu-Lapu and Mandaue",
    role: "Media Officer and Graphic Designer",
    start: "2024-08",
    end: "2025-05",
    dates: "A.Y. 2024–2025",
    location: "Mandaue City, Philippines",
    points: [
      "Handled media and graphic design for the college's community awareness, relations and extension services.",
      "Received the Leadership Award in September 2024 and a Certificate of Recognition in September 2025 for the role.",
    ],
  },
  {
    organization: "",
    role: "",
    start: "",
    end: "",
    dates: "",
    location: "",
    points: [],
  },
];

export const education: Education[] = [
  {
    organization: "University of Cebu - Lapu-Lapu and Mandaue",
    role: "Bachelor of Science in Information Technology",
    // The certificates place 3rd year in S.Y. 2025–2026, so first year was
    // 2023–2024. The earlier site said 2022: change this if that is right.
    start: "2023-08",
    end: "present",
    dates: "2023 to present",
    location: "Mandaue City, Philippines",
    points: ["Capstone: SafeTrack, a child-safety app for phones and Wear OS watches."],
    honors: ["Dean's Lister, A.Y. 2023–2024", "Dean's Lister, second semester, S.Y. 2025–2026"],
  },
  {
    // Senior high school
    organization: "",
    role: "",
    start: "",
    end: "",
    dates: "",
    location: "",
    points: [],
    honors: [],
  },
];
