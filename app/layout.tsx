import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import localFont from "next/font/local";
import { site, SITE_URL } from "@/lib/content";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });

// Playfair, cut down to the letters in "portfolio." It is used for that word only.
const playfair = localFont({
  src: "./fonts/playfair-hero.woff2",
  variable: "--font-playfair",
  style: "italic",
  weight: "400",
  display: "block",
});

const { profile, about } = site;
const title = `${profile.name}, ${profile.role.toLowerCase()}`;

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
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f5f5f2" },
    { media: "(prefers-color-scheme: dark)", color: "#1a1d21" },
  ],
};

// Runs before the first paint, so there is no flash of the wrong theme and the
// start-up screen only plays once per session (and never on a shared link).
const beforePaint = `(function(){try{
var d=document.documentElement,s=(JSON.parse(localStorage.getItem("gm.settings")||"{}").state)||{},a=s.appearance||"auto";
d.dataset.theme=a==="dark"||(a==="auto"&&matchMedia("(prefers-color-scheme: dark)").matches)?"dark":"light";
if(s.accent)d.dataset.accent=s.accent;
if(s.motion)d.dataset.motion=s.motion;
if(sessionStorage.getItem("gm.entered")||/[?&]app=/.test(location.search))d.dataset.booted="1";
}catch(e){document.documentElement.dataset.theme="light"}})()`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${playfair.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: beforePaint }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
