import { site, SITE_URL } from "./content";

const { profile } = site;

/** The one name of the person in everything a search engine reads. */
export const PERSON = `${SITE_URL}/#person`;

/** What shows under the title in search results. The name comes first, because that is what people search for. */
export const description = `${profile.name} is a full-stack developer and video editor in ${profile.city}, ${profile.country}. See projects, skills, experience, certificates and contact details.`;

function person() {
  const school = site.education.find((e) => e.organization);
  const [first, ...rest] = profile.name.split(" ");
  const last = rest.at(-1);
  return {
    "@type": "Person",
    "@id": PERSON,
    name: profile.name,
    alternateName: [`${first} ${last}`, "glykamarieee"],
    givenName: rest.slice(0, -1).length ? `${first} ${rest.slice(0, -1).join(" ")}` : first,
    familyName: last,
    jobTitle: profile.role,
    description,
    url: `${SITE_URL}/`,
    image: { "@type": "ImageObject", url: `${SITE_URL}${profile.portrait}`, caption: profile.name },
    address: { "@type": "PostalAddress", addressLocality: profile.city, addressCountry: profile.country },
    affiliation: school && { "@type": "CollegeOrUniversity", name: school.organization },
    knowsAbout: site.skills.filter((s) => s.level >= 3 || s.file?.snippet).map((s) => s.name),
    award: site.certificates.map((c) => `${c.title}, ${c.issuer}`),
    sameAs: profile.socials.map((s) => s.url).filter(Boolean),
  };
}

/** The facts for search engines: the site, the person, and the page they are on. */
export function jsonLd(page?: object) {
  const website = { "@type": "WebSite", "@id": `${SITE_URL}/#website`, url: `${SITE_URL}/`, name: profile.name, alternateName: `${profile.name} Portfolio`, inLanguage: "en", publisher: { "@id": PERSON } };
  return JSON.stringify({ "@context": "https://schema.org", "@graph": [website, person(), ...(page ? [page] : [])] }).replace(/</g, "\\u003c");
}
