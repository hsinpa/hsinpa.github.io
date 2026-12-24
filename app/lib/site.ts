// Site-wide facts: contact links, profile text and page metadata.

export const SITE_URL = "https://hsinpa.github.io";

export const CONTACT = {
  github: "https://github.com/hsinpa",
  linkedin: "https://www.linkedin.com/in/yuncheng-hsin-756b3941/",
  email: "hsinpa@gmail.com",
  resume: "https://docs.google.com/document/d/15NWs-KvJJAXsCYST-CNLqy3E5A1O2hgl2LSJEmtcIPU/edit?usp=sharing",
  resumeText: "https://docs.google.com/document/d/15NWs-KvJJAXsCYST-CNLqy3E5A1O2hgl2LSJEmtcIPU/export?format=txt",
};

// Education and languages come from the résumé.
export const PROFILE = {
  name: "Paul Hsin",
  nativeName: "辛昀城",
  role: "Senior Software Engineer: 3D graphics, full-stack and AI",
  summary:
    "10+ years building software across 3D graphics, web and AI, from VR video players and WebGL engines to cloud back ends and LLM agents.",
  about:
    "I just like programming. I like making cool, fancy things, and I still build games and graphics experiments on my own time. Lately my focus is on agentic coding pipelines: I'm experimenting with evaluation loops that check AI-written code for quality, for whether it matches the spec, and for how to test it.",
  education: {
    school: "City University of Hong Kong",
    degree: "Bachelor of Business Administration, Department of Information Systems, major in Electronic Commerce",
    period: "2011 – 2014",
  },
  languages: [
    { name: "English", level: "TOEIC 905, TOEFL 82" },
    { name: "Japanese", level: "JLPT N1" },
  ],
};

export const PROJECTS_SUMMARY =
  "Work outside my jobs: tech sharing, tech demos, outsourcing projects, and game jams and hackathons.";

/** The plain-text twin of a page (PAGE_DESIGN.md §5 "Text files for AI agents"). */
export function textPath(path: string): string {
  return path === "/" ? "/llms.txt" : `${path}.md`;
}

/**
 * Title, description, canonical URL and Open Graph tags for a page, so search results
 * and link previews (LinkedIn, Slack) show the page's own title and one-line summary.
 * `image` is a site path such as a project's cover; it becomes an absolute URL.
 */
export function pageMeta({
  title,
  description,
  path,
  image,
  type = "website",
}: {
  title: string;
  description: string;
  path: string;
  image?: string;
  type?: "website" | "article" | "profile";
}) {
  const url = SITE_URL + path;
  return [
    { title },
    { name: "description", content: description },
    { tagName: "link", rel: "canonical", href: url },
    { tagName: "link", rel: "alternate", type: "text/markdown", href: SITE_URL + textPath(path) },
    { property: "og:type", content: type },
    { property: "og:site_name", content: "Paul Hsin" },
    { property: "og:title", content: title },
    { property: "og:description", content: description },
    { property: "og:url", content: url },
    ...(image ? [{ property: "og:image", content: SITE_URL + image }] : []),
    { name: "twitter:card", content: image ? "summary_large_image" : "summary" },
  ];
}

/** Structured data about Paul for search engines and AI agents (schema.org Person), used on the home page. */
export const PERSON_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: PROFILE.name,
  alternateName: PROFILE.nativeName,
  jobTitle: "Senior Software Engineer",
  url: SITE_URL,
  email: `mailto:${CONTACT.email}`,
  sameAs: [CONTACT.linkedin, CONTACT.github],
  description: PROFILE.summary,
  alumniOf: { "@type": "CollegeOrUniversity", name: PROFILE.education.school },
  knowsLanguage: PROFILE.languages.map((language) => language.name),
  knowsAbout: [
    "3D graphics",
    "Unity (C#)",
    "WebGL",
    "Virtual reality",
    "Full-stack web development",
    "AWS",
    "LLM agents",
    "Agentic coding",
    "Machine learning",
  ],
};
