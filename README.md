<div align="center">

# Glyka Marie Amahan

**Software developer and video editor**

A portfolio that works like a desktop. Open the windows, drag them around, ask the assistant a question.

### [Open the portfolio](https://glykamarie.com)

[Everything on one plain page](https://glykamarie.com/simple)

<a href="https://glykamarie.com"><img src="public/media/projects/desktop-light.webp" alt="The desktop as it opens: folders for each project, a to-do note, the Dock, and the word portfolio drawn with a lens, a film reel and a porthole" width="900"></a>

</div>

## Projects

### SafeTrack

Child-safety tracking for families: live location, safe zones, SOS alerts, and a machine learning model that flags unusual movement. Capstone project, built in a team.

<p>
  <img src="public/media/projects/safetrack-home.webp" alt="SafeTrack home screen showing that a child is safe at school" width="190">
  <img src="public/media/projects/safetrack-location.webp" alt="SafeTrack satellite map with three safe zones" width="190">
  <img src="public/media/projects/safetrack-sos.webp" alt="SafeTrack home screen with a red banner asking for help" width="190">
  <img src="public/media/projects/safetrack-child.webp" alt="The child's side of SafeTrack with one large SOS button" width="190">
</p>

React Native, Expo, TypeScript, Supabase, PostgreSQL, Python, FastAPI, scikit-learn, C#, Mapbox

[Case study](https://glykamarie.com/?app=safari&project=safetrack) | [Code](https://github.com/glykamarieee/SafeTrack)

### SafeTrack Watch

A smartwatch app that lets a child call for help. Hold a button or shake the wrist, and the guardian gets an SOS with a location. With no signal, the watch keeps trying until the alert goes through.

<img src="public/media/projects/safetrack-watch-face.webp" alt="The watch face with one large red SOS button" width="190">

Kotlin, Jetpack Compose, Wear OS, Material 3, WorkManager, OkHttp, Supabase

[Case study](https://glykamarie.com/?app=safari&project=safetrack-watch) | [Code](https://github.com/glykamarieee/SafeTrack-Wear-Os)

### Ducq

A queue management platform for clinics, schools and offices. People take a ticket on their phone, staff call the next one with a single button, and priority tickets can never hold back everyone else. An AI assistant searches each organization's documents by meaning and shows its sources.

<img src="public/media/projects/ducq-home.webp" alt="Ducq home page: Leave the line. Keep your place. Plush ducks wait in the water beside a phone with ticket B-042" width="600">

Next.js, React, TypeScript, Tailwind CSS, Supabase, PostgreSQL, Vitest, Playwright

[Case study](https://glykamarie.com/?app=safari&project=queueai) | [Live site](https://ducq.vercel.app) | [Code](https://github.com/glykamarieee/QueueAI)

### NÚU Cafe

A cafe website you walk into: scroll from the door, past the bamboo columns, to a table. The hall and every dish on the menu are modeled and rendered in Blender. A design concept for a real cafe in Mactan, Cebu.

<img src="public/media/projects/cafe-hall.webp" alt="NÚU Cafe website opening on a hall of tall bamboo columns at sunset" width="600">

Next.js, React, TypeScript, Tailwind CSS, WebGL, Blender

[Case study](https://glykamarie.com/?app=safari&project=nuu) | [Live site](https://nuu-cafe.vercel.app) | [Code](https://github.com/glykamarieee/nuu)

### RestockSense

Soap dispensers that say when they need a refill. A scale under each bottle reports its weight, and a live dashboard puts the empty ones first. Built in a team of two.

<img src="public/media/projects/restocksense-fleet.webp" alt="RestockSense dashboard listing every dispenser, with the ones that need a refill first" width="600">

HTML, CSS, JavaScript, Node.js, C++, ESP32, Supabase, Vercel

[Case study](https://glykamarie.com/?app=safari&project=restocksense) | [Live site](https://restocksense.vercel.app) | [Code](https://github.com/glykamarieee/RestockSense)

## What to try

| Open | To |
| --- | --- |
| [Messages](https://glykamarie.com/?app=messages) | Ask the AI assistant about my work, or anything else. It uses RAG to answer from real facts |
| [Blueprint](https://glykamarie.com/?app=blueprint) | Plan a project, see it drawn, and send it to me |
| [Contacts](https://glykamarie.com/?app=contacts) | Slide between the developer and the video editor, and flip through the cards |
| [VS Code](https://glykamarie.com/?app=vscode) | Read real code from my projects |
| [GitHub](https://glykamarie.com/?app=github) | See a year of contributions as a city |
| [Wallet](https://glykamarie.com/?app=wallet) | Look through my certificates |
| [Terminal](https://glykamarie.com/?app=terminal) | Get around by typing. Start with `help` |

It works on phones too, where the desktop becomes a home screen. It has light and dark modes, and respects the reduced motion setting.

## Built with

Next.js, React, TypeScript, Tailwind CSS, Motion, Zustand and the Gemini API. Hosted on Vercel, designed in Figma.

### How the assistant answers

The assistant uses retrieval-augmented generation (RAG), so it answers from the facts in `content/` instead of guessing.

1. Before each build, the facts are split into short passages, and Gemini turns each one into an embedding.
2. A question is searched two ways: by words (BM25) and by meaning (embeddings). The two rankings are joined.
3. The best eight passages go to Gemini with the question, and the reply streams into the chat.

If the search by meaning does not answer in time, the search by words carries on alone. The code is in [`lib/assistant`](lib/assistant).

## Run it

You need Node.js 24 or newer.

```bash
git clone https://github.com/glykamarieee/New-Portfolio.git
cd New-Portfolio
npm install
npm run dev
```

Then open http://localhost:3000.

The assistant works without a key by answering from the facts in `content/`. To switch the AI on, copy `.env.example` to `.env.local` and add a [Gemini key](https://aistudio.google.com/apikey). The key is only read on the server. Never commit `.env.local`.

<details>
<summary><b>Settings</b></summary>

| Variable | What it does |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | The public address, used in link previews and the sitemap |
| `GEMINI_API_KEY` | Switches the AI assistant on |
| `GEMINI_MODEL` | Optional. A Gemini model to try first |
| `GITHUB_TOKEN` | Optional. Raises GitHub's hourly limit for the GitHub app |
| `NEXT_PUBLIC_SHOW_TODO` | Optional. `1` shows unfinished parts on a deployed site |

</details>

<details>
<summary><b>Change the content</b></summary>

All the words live in `content/`, so the components can stay as they are.

| To change | Edit |
| --- | --- |
| Name, role, city, email, links | `content/profile.ts` |
| Bio and values | `content/about.ts` |
| Projects and case studies | `content/projects.ts` |
| Jobs and schools | `content/experience.ts` |
| Certificates | `content/certificates.ts` |
| Skills, tools and code samples | `content/skills.ts`, `content/snippets/` |
| Services | `content/services.ts` |
| Photos and video edits | `content/media.ts` |
| To-do note, learning, books, Trash | `content/extras.ts` |
| Assistant greeting and questions | `content/assistant.ts` |
| Resume | `public/resume.pdf` |

</details>

<details>
<summary><b>Check a change</b></summary>

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

</details>

<details>
<summary><b>Where things are</b></summary>

```
app/                 pages, link previews and server routes
content/             the words and facts
components/system/   windows, Dock, menu bar, search, phone home screen
components/apps/     the apps, each loaded when it is first opened
components/icons/    app icons and tool logos
components/figures/  working models in the case studies
lib/                 window positions, links, search, the assistant
tests/               tests for the logic
```

</details>

## Credits

Inter and Playfair Display are used under the SIL Open Font License. The logos in `public/brand` belong to their owners and only show which tools were used. The files come from [Simple Icons](https://simpleicons.org) and [SVG Logos](https://github.com/gilbarbara/logos) (CC0), and [Devicon](https://devicon.dev), [Skill Icons](https://github.com/tandpfun/skill-icons) and [VSCode Icons](https://github.com/vscode-icons/vscode-icons) (MIT).

This is a personal project and is not affiliated with Apple.
