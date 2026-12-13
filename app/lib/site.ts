// Site-wide facts: contact links (home hero and footer) and page metadata.

export const SITE_URL = "https://hsinpa.github.io";

export const CONTACT = {
  github: "https://github.com/hsinpa",
  linkedin: "https://www.linkedin.com/in/yuncheng-hsin-756b3941/",
  email: "hsinpa@gmail.com",
  // TODO(user): placeholder until the résumé exists. Drop the PDF at public/resume.pdf, or point this at /resume.
  resume: "/resume.pdf",
};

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
  name: "Paul Hsin",
  alternateName: "辛昀城",
  jobTitle: "Senior Software Engineer",
  url: SITE_URL,
  email: `mailto:${CONTACT.email}`,
  sameAs: [CONTACT.linkedin, CONTACT.github],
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
