import localFont from "next/font/local";
import { Desktop } from "@/components/system/desktop";
import { site, SITE_URL } from "@/lib/content";
import { description, jsonLd, PERSON } from "@/lib/seo";

// Playfair, cut down to the letters in "portfolio." Only this page uses it, so
// only this page loads it.
const playfair = localFont({
  src: "./fonts/playfair-hero.woff2",
  variable: "--font-playfair",
  style: "italic",
  weight: "400",
  display: "block",
});

export default function Home() {
  return (
    <div className={`contents ${playfair.variable}`}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd({ "@type": "ProfilePage", "@id": `${SITE_URL}/#page`, url: `${SITE_URL}/`, name: `${site.profile.name} | Portfolio`, mainEntity: { "@id": PERSON } }) }} />
      <a
        href="/simple"
        className="fixed left-3 top-3 z-[9999] [transform:translateY(-6rem)] rounded-[8px] bg-accent px-4 py-2 text-sm font-medium text-white focus:[transform:none]"
      >
        Skip to the simple view
      </a>
      <Desktop />
      <noscript>
        <div style={{ position: "fixed", inset: 0, zIndex: 9999, background: "#f5f5f2", color: "#17191c", padding: "15vh 24px", textAlign: "center" }}>
          <p style={{ fontSize: 22, lineHeight: 1.4 }}>{site.profile.name}</p>
          <p style={{ fontSize: 16, marginTop: 8 }}>{description}</p>
          <p style={{ fontSize: 16, marginTop: 8 }}>
            This desktop needs JavaScript. <a href="/simple" style={{ textDecoration: "underline" }}>Read everything in the simple view.</a>
          </p>
        </div>
      </noscript>
    </div>
  );
}
