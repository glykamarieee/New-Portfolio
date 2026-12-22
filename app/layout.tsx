import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { site, SITE_URL } from "@/lib/content";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });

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

// Runs before the first paint, so there is no flash of the wrong theme or screen. A new
// tab starts up with the logo, every reload shows the lock screen, and a link shared to
// one app opens it right away the first time.
const beforePaint = `(function(){try{
var d=document.documentElement,s=(JSON.parse(localStorage.getItem("gm.settings")||"{}").state)||{},a=s.appearance||"auto";
d.dataset.theme=a==="dark"||(a==="auto"&&matchMedia("(prefers-color-scheme: dark)").matches)?"dark":"light";
if(s.accent)d.dataset.accent=s.accent;
if(s.motion)d.dataset.motion=s.motion;
d.dataset.start=sessionStorage.getItem("gm.entered")?"lock":/[?&]app=/.test(location.search)?"desktop":"boot";
}catch(e){document.documentElement.dataset.theme="light"}})()`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: beforePaint }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
