import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import localFont from "next/font/local";
import { site, SITE_URL } from "@/lib/content";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });

// The typefaces of the projects themselves, loaded only when one is on screen.
const jakarta = localFont({
  src: [{ path: "./fonts/jakarta-500.woff2", weight: "500" }, { path: "./fonts/jakarta-700.woff2", weight: "700" }, { path: "./fonts/jakarta-800.woff2", weight: "800" }],
  variable: "--font-jakarta-file", display: "swap", preload: false,
});
const geist = localFont({ src: "./fonts/geist.woff2", weight: "100 900", variable: "--font-geist-file", display: "swap", preload: false });
// Drawn from the logo of NÚU Cafe, for its website.
const nuu = localFont({ src: "./fonts/nuu-display.otf", variable: "--font-nuu-file", display: "swap", preload: false, adjustFontFallback: false });

const { profile, about } = site;
const title = `${profile.name} | Portfolio`;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: title, template: `%s | ${profile.name}` },
  description: about.shortBio,
  authors: [{ name: profile.name }],
  alternates: { canonical: "/" },
  openGraph: { type: "website", url: "/", siteName: profile.name, title, description: about.shortBio },
  twitter: { card: "summary_large_image", title, description: about.shortBio },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  // The keyboard makes room for itself, so the field being typed in stays in view.
  interactiveWidget: "resizes-content",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f5f5f2" },
    { media: "(prefers-color-scheme: dark)", color: "#1a1d21" },
  ],
};

// Runs before the first paint, so there is no flash of the wrong theme or screen. A new
// tab starts up with the logo, every reload shows the lock screen, and a link shared to
// one app opens it right away the first time. On a slow connection the lock screen can
// be there before the rest of the site, so a click or a key on it is noted for later.
const beforePaint = `(function(){try{
var d=document.documentElement,s=(JSON.parse(localStorage.getItem("gm.settings")||"{}").state)||{},a=s.appearance||"auto";
d.dataset.theme=a==="dark"||(a==="auto"&&matchMedia("(prefers-color-scheme: dark)").matches)?"dark":"light";
if(s.accent)d.dataset.accent=s.accent;
if(s.motion)d.dataset.motion=s.motion;
d.dataset.start=sessionStorage.getItem("gm.entered")?"lock":/[?&]app=/.test(location.search)?"desktop":"boot";
var early=window.gmEarly=new AbortController(),knock=function(e){
var top=document.elementFromPoint(innerWidth/2,innerHeight/2);
if(!/^(Tab|Shift|Control|Alt|Meta)$/.test(e.key)&&top&&top.closest("[data-lock]"))d.dataset.knock=""};
addEventListener("click",knock,{signal:early.signal});addEventListener("keydown",knock,{signal:early.signal});
}catch(e){document.documentElement.dataset.theme="light"}})()`;

// The same date and time as lock-screen.tsx, for until React is there.
const lockClock = `(function(){var n=new Date(),q=function(s,t){document.querySelectorAll(s).forEach(function(e){e.textContent=t})};
q(".lock-day",n.toLocaleDateString("en-US",{weekday:"long",month:"long",day:"numeric"}));
q(".lock-clock",n.toLocaleTimeString("en-US",{hour:"numeric",minute:"2-digit"}).replace(/\\s?[AP]M/i,""))})()`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${jakarta.variable} ${geist.variable} ${nuu.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: beforePaint }} />
      </head>
      <body>
        {children}
        <script dangerouslySetInnerHTML={{ __html: lockClock }} />
      </body>
    </html>
  );
}
