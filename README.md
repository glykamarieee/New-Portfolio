# New Portfolio

The portfolio of Glyka Marie Amahan, software developer and video editor. It works like a desktop: projects open in Safari, the resume in Preview, certificates in Wallet, and an assistant answers questions in Messages. On a phone it becomes a home screen.

**Live site:** https://gma-portfolio.vercel.app
**Everything on one plain page:** https://gma-portfolio.vercel.app/simple

![The desktop as it opens](public/media/projects/desktop-light.webp)

## Run it on your computer

You need Node.js 24 or newer.

```bash
npm install
npm run dev
```

Open http://localhost:3000. While you work locally, anything that is still blank shows as a **[TODO]** tag, and apps with nothing in them stay visible so you can see what they need. On the live site the tags are gone and those apps are hidden.

## Change the content

All the words live in `content/`. You never need to touch the components.

| To change | Edit |
| --- | --- |
| Name, role, city, email, social links, booking link, intro video | `content/profile.ts` |
| Short bio, long bio, values, fun facts | `content/about.ts` |
| Projects and case studies | `content/projects.ts` |
| Jobs and schools | `content/experience.ts` |
| Certificates | `content/certificates.ts` |
| Skills and tools by type, levels and code samples | `content/skills.ts`, `content/snippets/` |
| Services in the App Store | `content/services.ts` |
| Photo albums and video edits | `content/media.ts` |
| To-do note, things you are learning, books, the Trash | `content/extras.ts` |
| The assistant's name, greeting and starter questions | `content/assistant.ts` |

A blank value (`""` or `[]`) means "not supplied yet". `content/types.ts` explains every field, and your editor will underline anything that does not fit.

**Add a project.** Copy a block in `content/projects.ts` and give it a new `slug`. Put its pictures in `public/media/projects/`. It then appears on the desktop, in Finder, Safari, the Dock, search and the simple view. Its link is `/?app=safari&project=your-slug`.

**Replace the resume.** Save your PDF as `public/resume.pdf`. Delete the file and every resume button disappears.

**Add a video edit.** Fill in the block in `content/media.ts` and Premiere Pro appears. H.264 MP4 files play everywhere. Keep each one under 100 MB, which is GitHub's limit, or link to a file hosted elsewhere.

**Add a certificate.** Cover ID numbers on the scan before you upload it. This repository is public.

**Move to another city.** Change it in `content/profile.ts`, then run `npm run map` to redraw the map.

## Change the design in Figma

The Figma file **New Portfolio** holds the desktop, all 17 windows, the phone screens and the simple view as editable layers. Its first page, **Start here**, is a short guide.

1. Edit a frame. Words, colors, spacing and positions are ordinary layers.
2. Right-click the frame and choose **Copy link to selection**.
3. Send the link with one sentence about the change to whoever updates the code, a person or Claude.

Figma and the site are separate. An edit shows on the site once the code is updated.

| In Figma | In the code |
| --- | --- |
| **Variables**, **Colors** (light and dark) | `app/globals.css`. The names match: `accent` is `--accent` |
| Text styles | The `--text-` sizes in `app/globals.css`. `sm/Medium` is `text-sm font-medium` |
| Page **Desktop** | `components/system/`: `hero.tsx`, `menu-bar.tsx`, `dock.tsx`, `desktop-icons.tsx`, `stickies.tsx` |
| Page **Windows** | `components/apps/`, one file for each app. The window frame is `components/system/windows.tsx` |
| Page **Phone** | `components/system/phone.tsx` |
| Page **Simple view** | `app/simple/page.tsx` |
| Page **Tokens and icons** | `components/icons/app-icons.tsx` |
| The words themselves | `content/` |

The file shows name@example.com in place of the real address, and pictures as they were when it was made.

## Turn on the assistant

Messages always answers. Without a key it writes its replies from the facts in `content/`, which covers the usual questions about you, your projects, your skills and working together. With a free Gemini key it can talk about anything, in any language, and it remembers the conversation.

1. Create a key at https://aistudio.google.com/apikey.
2. On the live site: in Vercel, open the project, then **Environment Variables**. Add `GEMINI_API_KEY` as a **Secret** for **Production**, then redeploy.
3. On your computer: copy `.env.example` to `.env.local` and paste the key after `GEMINI_API_KEY=`. Restart `npm run dev`.

Never paste the key into any other file. It is only read on the server, in `app/api/chat/route.ts`, and `.env.local` is ignored by Git.

- About you, it only uses what is in `content/`. Your email address and map coordinates are left out of what it reads.
- It asks the first model in `lib/assistant/config.ts`, and the next one too if that one is slow or busy. The first to answer wins. When every free allowance is used up, the replies come from `content/` again.
- Each visitor can ask 12 questions a minute and 100 a day. Change the limits in `lib/assistant/config.ts`. They are counted on each server, so treat them as approximate.
- Its rules are in `lib/assistant/prompt.ts`, the answers it gives without a key in `lib/assistant/local.ts`, and the buttons it may show in `lib/assistant/actions.ts`.
- On Gemini's free tier, Google may use the questions to improve its products. Messages tells visitors to leave out anything private.

## Put it online

The site runs on Vercel as the project `gma-portfolio`. Once Vercel is connected to this repository, every push to `main` goes live by itself.

| Variable | Needed | What it does |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Yes | The public address, used in link previews and the sitemap |
| `GEMINI_API_KEY` | For the assistant | Switches the AI on |
| `GEMINI_MODEL` | No | Uses another Gemini model |
| `GITHUB_TOKEN` | No | Raises GitHub's hourly limit for the GitHub app |

To use your own domain, add it in Vercel under **Settings**, **Domains**, then update `NEXT_PUBLIC_SITE_URL` and redeploy.

## Check your changes

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

Other commands:

- `npm run stack` prints your skills by type.
- `npm run github` saves a copy of your public GitHub activity, shown when GitHub is busy.
- `npm run map` redraws the map in Find My.
- `node scripts/make-doodles.mjs` redraws the pattern behind Messages.
- `npm run world` redraws the world map in Clock. The cities are in `lib/cities.ts`.

## Where things are

```
app/                 pages, link previews and the three server routes
content/             everything you write
components/system/   the desktop: windows, Dock, menu bar, search, phone home screen
components/apps/     one file for each app, loaded when it is first opened
components/icons/    the app icons, drawn for this site, and the official logos of the tools
components/figures/  the working models in the case studies
lib/                 window positions, links, search, the assistant and other logic
tests/               tests for the logic
```

Built with Next.js, TypeScript, Tailwind CSS, Motion and Zustand. Inter and Playfair Display are used under the SIL Open Font License.

The logos in `public/brand` belong to their owners and only show which tools were used. The files come from [Simple Icons](https://simpleicons.org) and [SVG Logos](https://github.com/gilbarbara/logos) (CC0), and [Devicon](https://devicon.dev), [Skill Icons](https://github.com/tandpfun/skill-icons) and [VSCode Icons](https://github.com/vscode-icons/vscode-icons) (MIT).
