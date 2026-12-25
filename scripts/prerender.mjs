// Runs after `vite build` and the SSR build (see "build" in package.json).
// 1. Renders both pages to HTML and puts it inside #root, so search engines, link
//    previews and visitors without JavaScript see the real content.
// 2. Adds structured data (JSON-LD) describing the person, the services and the FAQ.
// 3. Writes sitemap.xml and robots.txt.
import { readFileSync, rmSync, writeFileSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";
import { loadEnv } from "vite";

const root = fileURLToPath(new URL("..", import.meta.url));
const dist = `${root}dist`;
const ssrDir = `${root}dist-ssr`;
const site = loadEnv("production", root).VITE_SITE_URL.replace(/\/$/, "");
const read = (file) => JSON.parse(readFileSync(`${root}src/data/${file}`, "utf8"));

const profile = read("profile.json");
const services = read("services.json");
const faq = read("faq.json");
const skills = read("skills.json");

const abs = (path) => `${site}${path}`;
const personId = `${site}/#person`;

const person = {
  "@type": "Person",
  "@id": personId,
  name: profile.name,
  alternateName: profile.shortName,
  jobTitle: profile.role,
  description: profile.tagline,
  url: `${site}/`,
  image: abs(profile.photo),
  email: `mailto:${profile.email}`,
  address: { "@type": "PostalAddress", addressLocality: "Bengaluru", addressCountry: "IN" },
  affiliation: {
    "@type": "CollegeOrUniversity",
    name: profile.education.schoolFull,
    alternateName: profile.education.school,
  },
  sameAs: [profile.github, profile.linkedin].filter(Boolean),
};

const home = [
  {
    "@type": "WebSite",
    "@id": `${site}/#website`,
    url: `${site}/`,
    name: `${profile.shortName}: ${profile.tagline}`,
    inLanguage: "en-IN",
    publisher: { "@id": personId },
  },
  person,
  {
    "@type": "ProfessionalService",
    "@id": `${site}/#service`,
    name: `${profile.shortName}: ${profile.tagline}`,
    description: services.map((service) => service.text).join(" "),
    url: `${site}/`,
    image: abs("/images/og-card.jpg"),
    email: profile.email,
    founder: { "@id": personId },
    address: { "@type": "PostalAddress", addressLocality: "Bengaluru", addressCountry: "IN" },
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Services",
      itemListElement: services.map((service) => ({
        "@type": "Offer",
        itemOffered: { "@type": "Service", name: service.title, description: service.text },
      })),
    },
  },
  {
    "@type": "FAQPage",
    "@id": `${site}/#faq`,
    mainEntity: faq.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  },
];

const research = [
  {
    "@type": "ProfilePage",
    "@id": `${site}/research/#page`,
    url: `${site}/research/`,
    name: `Résumé & research | ${profile.name}`,
    inLanguage: "en-IN",
    mainEntity: {
      ...person,
      knowsAbout: skills.core.map((skill) => skill.name),
    },
  },
];

// "</" can't appear inside the <script> tag
const jsonLd = (graph) =>
  `<script type="application/ld+json">${JSON.stringify({
    "@context": "https://schema.org",
    "@graph": graph,
  }).replace(/</g, "\\u003c")}</script>`;

const { render } = await import(pathToFileURL(`${ssrDir}/entry-server.js`).href);

for (const [page, file, graph] of [
  ["home", `${dist}/index.html`, home],
  ["research", `${dist}/research/index.html`, research],
]) {
  const html = readFileSync(file, "utf8");
  const shell = '<div id="root"></div>';
  if (!html.includes(shell)) throw new Error(`no empty #root in ${file}`);
  const out = html
    .replace(shell, `<div id="root">${render(page)}</div>`)
    .replace("</head>", `    ${jsonLd(graph)}\n  </head>`);
  writeFileSync(file, out);
  console.log(`prerendered ${file.slice(root.length)} (${Math.round(out.length / 1024)} kB)`);
}

const today = new Date().toISOString().slice(0, 10);
writeFileSync(
  `${dist}/sitemap.xml`,
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>${site}/</loc><lastmod>${today}</lastmod><priority>1.0</priority></url>
  <url><loc>${site}/research/</loc><lastmod>${today}</lastmod><priority>0.7</priority></url>
</urlset>
`,
);
writeFileSync(`${dist}/robots.txt`, `User-agent: *\nAllow: /\n\nSitemap: ${site}/sitemap.xml\n`);
console.log("wrote dist/sitemap.xml and dist/robots.txt");

rmSync(ssrDir, { recursive: true, force: true });
