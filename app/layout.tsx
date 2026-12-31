import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import localFont from "next/font/local";
import { site, SITE_URL } from "@/lib/content";
import { description } from "@/lib/seo";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });

// The typefaces of the projects themselves, loaded only when one is on screen.
const jakarta = localFont({
  src: [{ path: "./fonts/jakarta-500.woff2", weight: "500" }, { path: "./fonts/jakarta-700.woff2", weight: "700" }, { path: "./fonts/jakarta-800.woff2", weight: "800" }],
  variable: "--font-jakarta-file", display: "swap", preload: false,
});
const geist = localFont({ src: "./fonts/geist.woff2", weight: "100 900", variable: "--font-geist-file", display: "swap", preload: false });
const overpass = localFont({ src: "./fonts/overpass.woff2", weight: "100 900", variable: "--font-overpass-file", display: "swap", preload: false });
// Drawn from the logo of NÚU Cafe, for its website.
const nuu = localFont({ src: "./fonts/nuu-display.otf", variable: "--font-nuu-file", display: "swap", preload: false, adjustFontFallback: false });

const { profile } = site;
const title = `${profile.name} | Portfolio`;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: title, template: `%s | ${profile.name}` },
  description,
  applicationName: profile.name,
  authors: [{ name: profile.name, url: SITE_URL }],
  creator: profile.name,
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 } },
  alternates: { canonical: "/" },
  openGraph: { type: "website", url: "/", siteName: profile.name, title, description },
  twitter: { card: "summary_large_image", title, description },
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
// gmFilm picks the opening's film: upright or wide, and a light one for a slow device or line.
// If the site never starts, on a browser it does not know, that click leads to the simple
// page instead, so nobody stays stuck. Very old browsers have to be able to read this part.
const beforePaint = `(function(){try{
var d=document.documentElement,s=(JSON.parse(localStorage.getItem("gm.settings")||"{}").state)||{},a=s.appearance||"auto";
d.dataset.theme=a==="dark"||(a==="auto"&&matchMedia("(prefers-color-scheme: dark)").matches)?"dark":"light";
if(s.accent)d.dataset.accent=s.accent;
if(s.motion)d.dataset.motion=s.motion;
d.dataset.start=sessionStorage.getItem("gm.entered")?"lock":/[?&]app=/.test(location.search)?"desktop":"boot";
if(d.dataset.start==="boot")d.dataset.film="";
window.gmFilm=function(v){var n=navigator,c=n.connection||{},weak=(n.deviceMemory||8)<=4||(n.hardwareConcurrency||8)<=2||c.saveData||/2g|3g/.test(c.effectiveType||"");
v.src="/media/opening/"+(matchMedia("(max-aspect-ratio: 3/4)").matches?"tall":"wide")+(weak?"-light":"")+".mp4"};
var early=window.gmEarly=new AbortController(),broke=0,leave=0,plain=function(){if(!early.signal.aborted)location.href="/simple"};
addEventListener("error",function(e){if(e.message||(e.target&&e.target.tagName==="SCRIPT"))broke=1},true);
var knock=function(e){
var top=document.elementFromPoint(innerWidth/2,innerHeight/2);
if(!/^(Tab|Shift|Control|Alt|Meta)$/.test(e.key)&&top&&top.closest("[data-lock]")){d.dataset.knock="";
if(!leave)leave=setTimeout(function(){if(broke||document.readyState==="complete")plain();else addEventListener("load",function(){setTimeout(plain,6000)})},broke?400:6000)}};
addEventListener("click",knock,{signal:early.signal});addEventListener("keydown",knock,{signal:early.signal});
}catch(e){document.documentElement.dataset.theme="light"}})()`;

// The same date and time as lock-screen.tsx, for until React is there.
const lockClock = `(function(){var n=new Date(),q=function(s,t){document.querySelectorAll(s).forEach(function(e){e.textContent=t})};
q(".lock-day",n.toLocaleDateString("en-US",{weekday:"long",month:"long",day:"numeric"}));
q(".lock-clock",n.toLocaleTimeString("en-US",{hour:"numeric",minute:"2-digit"}).replace(/\\s?[AP]M/i,""))})()`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${jakarta.variable} ${geist.variable} ${overpass.variable} ${nuu.variable}`} suppressHydrationWarning>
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
