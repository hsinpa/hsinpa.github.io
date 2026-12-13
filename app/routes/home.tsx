import { Link } from "react-router";
import type { Route } from "./+types/home";
import { cls, focusRing } from "../components/ui";
import { ZoomableImage } from "../components/ZoomableImage";
import { CONTACT, PERSON_JSON_LD, pageMeta } from "../lib/site";

export function meta({}: Route.MetaArgs) {
  return [
    ...pageMeta({
      title: "Paul Hsin — Senior Software Engineer",
      description:
        "Senior software engineer with 10+ years in 3D graphics, full-stack web development and AI: agentic coding and machine learning.",
      path: "/",
      type: "profile",
    }),
    { "script:ld+json": PERSON_JSON_LD },
  ];
}

const HERO_LINKS = [
  { label: "Email", href: `mailto:${CONTACT.email}` },
  { label: "LinkedIn ↗", href: CONTACT.linkedin },
  { label: "GitHub ↗", href: CONTACT.github },
  { label: "Résumé", href: CONTACT.resume },
];

// Draft data: inline for now. Moves to app/content/*.md (PAGE_DESIGN.md §6) once the content pipeline exists.

const SELECTED_WORK = [
  {
    title: "Firmware OTA for millions of devices",
    org: "ViewSonic Infrastructure",
    year: "2026",
    summary:
      "Cut firmware download cost about 25% and added scheduled, geographic rollout rules to a NestJS rewrite.",
    tags: ["NestJS", "PostgreSQL", "CloudFront", "Terraform"],
    href: "/experience/viewsonic/infrastructure/firmware-ota",
  },
  {
    title: "Device logger pipeline on AWS",
    org: "ViewSonic Infrastructure",
    year: "2026",
    summary:
      "A shared, cost-controlled log pipeline: Cognito → Firehose → S3 Parquet → Athena, managed with Terraform.",
    tags: ["AWS", "Firehose", "Athena", "Terraform"],
    href: "/experience/viewsonic/infrastructure/logger-system",
  },
  {
    title: "Pull request review agent",
    org: "ViewSonic Generative AI",
    year: "2025",
    summary: "An LLM agent that reviews diffs against team rules and architecture context before a human does.",
    tags: ["LLM", "Agents", "GitHub API"],
    href: "/experience/viewsonic/generative-ai/pull-request-agent",
  },
  {
    title: "Video conference inside a Unity metaverse",
    org: "ViewSonic UNIVERSE",
    year: "2022",
    summary: "A WebRTC conference on self-hosted Janus servers that replaced a costly third-party service.",
    tags: ["Unity (C#)", "WebRTC", "Janus"],
    href: "/experience/viewsonic/universe/video-conference",
  },
];

type ExperienceEntry = {
  company: string;
  href: string;
  location: string;
  logo: string | null;
  teams: {
    /** Block title. For a company without teams, use the role here and leave `role` out. */
    title: string;
    role?: string;
    period: string;
    summary: string;
    /** Plain mono line under the summary; omit to show none. */
    stack?: string[];
    href: string;
  }[];
};

const EXPERIENCE: ExperienceEntry[] = [
  {
    company: "ViewSonic",
    href: "/experience/viewsonic",
    location: "Taiwan",
    logo: "/images/logo/viewsonic_logo.jpg",
    teams: [
      {
        title: "Infrastructure",
        role: "Senior Software Engineer",
        period: "2025 – 2026",
        summary: "Moved firmware OTA to a NestJS rewrite on CloudFront, built a shared device-log pipeline on AWS, then worked on the IFP's Android launcher.",
        stack: ["NestJS", "Terraform", "AWS", "Android", "Claude Code"],
        href: "/experience/viewsonic/infrastructure",
      },
      {
        title: "Generative AI",
        role: "Senior Software Engineer",
        period: "2024 – 2025",
        summary: "Built LLM agents for pull request review, teaching and quiz generation, and Vulkan super resolution for AirSync.",
        stack: ["LangGraph", "RAG", "Vulkan"],
        href: "/experience/viewsonic/generative-ai",
      },
      {
        title: "UNIVERSE",
        role: "Senior Unity Developer",
        period: "2021 – 2023",
        summary: "Laid the architecture of a Unity metaverse classroom, with a WebRTC video conference and an interior editor.",
        stack: ["Unity (C#)", "WebRTC"],
        href: "/experience/viewsonic/universe",
      },
    ],
  },
  {
    company: "HTC",
    href: "/experience/htc",
    location: "Taiwan",
    logo: "/images/logo/htc_logo.png",
    teams: [
      {
        title: "Viveport",
        role: "Senior Viveport Developer",
        period: "2018 – 2021",
        summary: "Extended the Viveport Video VR player on four headsets, with faster loading, subscriptions and a 6-DoF mode.",
        stack: ["Unity (C#)", "Android (Java)"],
        href: "/experience/htc",
      },
    ],
  },
  {
    company: "Wrainbo",
    href: "/experience/wrainbo",
    location: "Taiwan · Dreamit Ventures, Philadelphia",
    logo: "/images/logo/wrainbo_logo.png",
    teams: [
      {
        title: "Full-stack Developer",
        period: "2015 – 2018",
        summary: "Built two educational mobile games, including the award-winning Business Battle, and a web-based dialogue editor.",
        stack: ["Unity (C#)", "JavaScript", "PHP (Laravel)"],
        href: "/experience/wrainbo",
      },
    ],
  },
  {
    company: "Bull-B Tech",
    href: "/experience/bull-b-tech",
    location: "Hong Kong",
    logo: "/images/logo/bullb-tech-mark.png",
    teams: [
      {
        title: "Intern → Full-stack Developer",
        period: "2013 – 2015",
        summary: "Built client websites, CMS back ends and mobile apps at a Hong Kong outsourcing company.",
        stack: ["PHP (Laravel)", "Android (Java)", "Unity (C#)"],
        href: "/experience/bull-b-tech",
      },
    ],
  },
];

// Spans are computed from the team periods ("2021 – 2023"), so they never drift from the data.
const years = (period: string) => {
  const [start, end] = period.split("–").map((s) => s.trim());
  const thisYear = new Date().getFullYear();
  const toYear = (s: string) => (s === "Present" ? thisYear : Number(s));
  return { start: toYear(start), end: toYear(end ?? start), endLabel: end ?? start };
};

function companySpan(c: ExperienceEntry) {
  const ys = c.teams.map((t) => years(t.period));
  const start = Math.min(...ys.map((y) => y.start));
  const last = ys.reduce((a, b) => (b.end > a.end ? b : a));
  const length = Math.max(1, last.end - start);
  return { label: `${start} – ${last.endLabel}`, length: `${length} ${length === 1 ? "yr" : "yrs"}` };
}

const careerYears = (() => {
  const ys = EXPERIENCE.flatMap((c) => c.teams.map((t) => years(t.period)));
  return Math.max(...ys.map((y) => y.end)) - Math.min(...ys.map((y) => y.start));
})();

// Closes the Experience section: set apart from the timeline in a surface box (PAGE_DESIGN.md §4).
// Counts are from OLD_CONTENT.md: side projects A.2 + B.7, outsourcing = Expect Studio (A.1), hackathons A.3.
const SIDE_PROJECTS = {
  period: "2013 – Present",
  summary:
    "Alongside every job: WebGL render engines, AR and computer-vision experiments, VR training apps for clients, and a game jam most years.",
  stats: [
    { value: "15", label: "side projects" },
    { value: "4", label: "outsourcing projects" },
    { value: "11", label: "hackathons" },
  ],
  highlights: [
    { src: "/images/projects/katachi.jpg", alt: "A 3D scene with brick pillars, trees and shadows", title: "Katachi", meta: "WebGL 1.0 engine · 2021" },
    { src: "/images/projects/depth-image.jpg", alt: "A photo of a cat turned into a 3D mesh from a predicted depth map", title: "3D image from depth", meta: "Computer vision · 2020" },
    { src: "/images/projects/game-jams/ggj-2023-winter-worm.jpg", alt: "Game screen of a leaf with veins and spreading cells", title: "Winter Worm Summer Grass", meta: "Global Game Jam · 2023" },
  ],
};

function ArrowLink({ to, children }: { to: string; children: React.ReactNode }) {
  return (
    <Link to={to} className={`inline-block py-2 text-sm font-medium ${cls.link}`}>
      {children} →
    </Link>
  );
}

function SectionHeader({
  id,
  title,
  meta,
  more,
}: {
  id: string;
  title: string;
  meta?: string;
  more?: { to: string; label: string };
}) {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-x-4">
      <h2 id={id} className={cls.h2}>
        {title}
      </h2>
      {meta && <p className={cls.meta}>{meta}</p>}
      {more && <ArrowLink to={more.to}>{more.label}</ArrowLink>}
    </div>
  );
}

export default function Home() {
  return (
    <main id="main" className={`${cls.container} ${cls.pageTop}`}>
      {/* 1. Hero */}
      <section data-component="Hero" aria-labelledby="hero-name">
        <h1 id="hero-name" className={cls.heroName}>
          Paul Hsin
          <span lang="zh-Hant" className={cls.heroNativeName}>
            辛昀城
          </span>
        </h1>
        <p className="mt-3 text-xl leading-snug font-medium text-ink">
          Senior Software Engineer: 3D graphics, full-stack and AI
        </p>
        <p className={`mt-4 max-w-[60ch] ${cls.lead}`}>
          10+ years building software across 3D graphics, web and AI, from VR video players and WebGL engines to
          cloud back ends and LLM agents.
        </p>
        <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-1">
          {HERO_LINKS.map((l) => (
            <li key={l.label}>
              <a href={l.href} className={`inline-block py-2 text-base font-medium ${cls.link}`}>
                {l.label}
              </a>
            </li>
          ))}
        </ul>
      </section>

      {/* 2. Experience (right after the hero): the top level of the experience pages (there is no /experience route).
          The header nav and company-page breadcrumbs link here via /#experience. */}
      <section
        data-component="Experience"
        id="experience"
        aria-labelledby="experience-heading"
        className={`scroll-mt-20 ${cls.sectionTight}`}
      >
        <SectionHeader
          id="experience-heading"
          title="Experience"
          meta={`${careerYears} years · ${EXPERIENCE.length} companies`}
        />
        <ol className="mt-6">
          {EXPERIENCE.map((c, i) => {
            const span = companySpan(c);
            return (
            <li key={c.company}>
              <div className={cls.timelineRow}>
                <p className={`${cls.timelineCompanyDate} ${i > 0 ? cls.timelineCompanyDateNext : ""}`}>
                  <span className="block font-medium text-ink">{span.label}</span>
                  <span className="block text-muted">{span.length}</span>
                </p>
                <div className={`${cls.timelineCompany} ${i > 0 ? cls.timelineCompanyNext : ""}`}>
                  <div className="flex items-center gap-4 md:min-h-10">
                    {c.logo ? (
                      <img src={c.logo} alt="" width={40} height={40} loading="lazy" className={`${cls.timelineLogo} ${cls.companyLogo}`} />
                    ) : (
                      <span aria-hidden="true" className={`${cls.timelineLogo} grid place-items-center font-mono text-xs text-muted ${cls.companyLogo}`}>
                        {"</>"}
                      </span>
                    )}
                    <div className="min-w-0">
                      <h3 className={cls.timelineCompanyName}>
                        <Link to={c.href} className={`hover:text-accent ${focusRing}`}>
                          {c.company}
                        </Link>
                      </h3>
                      <p className={cls.meta}>{c.location}</p>
                      <p className={`md:hidden ${cls.monoMeta}`}>
                        {span.label} · {span.length}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
              <ul>
                {c.teams.map((t, j) => {
                  const current = t.period.endsWith("Present");
                  // Leave out a role that repeats the team above, so changes of role stand out.
                  const showRole = t.role && t.role !== c.teams[j - 1]?.role;
                  // A single team spans the whole company: its dates are already in the company row.
                  const showPeriod = t.period !== span.label;
                  return (
                    <li key={t.href} className={cls.timelineRow}>
                      <span className={cls.timelineDate}>{showPeriod && t.period}</span>
                      <div className={cls.timelineRail}>
                        <span
                          aria-hidden="true"
                          className={`${cls.timelineDot} ${current ? cls.timelineDotCurrent : cls.timelineDotPast}`}
                        />
                        <Link to={t.href} className={cls.timelineBlock}>
                          {showPeriod && <span className={`block md:hidden ${cls.monoMeta}`}>{t.period}</span>}
                          <span className="block font-semibold leading-6 text-ink transition-colors group-hover:text-accent">
                            {t.title}
                            <span
                              aria-hidden="true"
                              className="ml-1.5 inline-block font-normal text-muted transition motion-reduce:transition-none group-hover:translate-x-0.5 group-hover:text-accent"
                            >
                              →
                            </span>
                          </span>
                          {showRole && <span className={`mt-0.5 block ${cls.meta}`}>{t.role}</span>}
                          <span className={`mt-1 block ${cls.body}`}>{t.summary}</span>
                          {t.stack && <span className={`mt-2 block ${cls.monoMeta}`}>{t.stack.join(" · ")}</span>}
                        </Link>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </li>
            );
          })}
        </ol>

        <div data-component="SideProjects" className={`mt-12 ${cls.sideBox}`}>
          <div className="flex flex-col gap-1 md:flex-row md:items-baseline md:justify-between md:gap-4">
            <div>
              <p className={cls.eyebrow}>Outside work</p>
              <h3 className={`mt-2 ${cls.h3}`}>Personal projects</h3>
            </div>
            <span className={cls.monoMeta}>{SIDE_PROJECTS.period}</span>
          </div>
          <p className={`mt-2 max-w-[68ch] ${cls.body}`}>{SIDE_PROJECTS.summary}</p>

          <dl className="mt-5 grid grid-cols-3 gap-4">
            {SIDE_PROJECTS.stats.map((s) => (
              <div key={s.label} className="flex flex-col-reverse justify-end">
                <dt className={`hyphens-auto ${cls.caption}`}>{s.label}</dt>
                <dd className={cls.metric}>{s.value}</dd>
              </div>
            ))}
          </dl>

          {/* Phones: compact rows (small thumbnail left, text right) so the box stays short. sm+: 3 columns. */}
          <ul className="mt-6 grid gap-3 sm:grid-cols-3 sm:gap-4">
            {SIDE_PROJECTS.highlights.map((p) => (
              <li key={p.title} className="grid min-w-0 grid-cols-[7rem_1fr] items-center gap-3 sm:block">
                <ZoomableImage src={p.src} alt={p.alt} width={800} height={450} className={cls.thumb} />
                <div className="min-w-0">
                  <p className="text-sm font-medium text-ink sm:mt-2">{p.title}</p>
                  <p className={cls.monoMeta}>{p.meta}</p>
                </div>
              </li>
            ))}
          </ul>

          <div className="mt-4">
            <ArrowLink to="/projects">All projects</ArrowLink>
          </div>
        </div>
      </section>

      {/* 3. Selected work */}
      <section data-component="SelectedWork" aria-labelledby="selected-work" className={cls.section}>
        <SectionHeader id="selected-work" title="Selected work" />
        <ul className={`mt-6 ${cls.cardGrid}`}>
          {SELECTED_WORK.map((w) => (
            <li key={w.href} className="min-w-0">
              <Link to={w.href} className={`group flex h-full flex-col ${cls.card} hover:bg-ink/4 ${focusRing}`}>
                <p className={cls.meta}>
                  {w.org} · {w.year}
                </p>
                <div className="mt-2 flex items-baseline justify-between gap-4">
                  <h3 className={`${cls.h3} transition-colors group-hover:text-accent`}>{w.title}</h3>
                  <span aria-hidden="true" className="text-muted transition-colors group-hover:text-accent">
                    →
                  </span>
                </div>
                <p className={`mt-2 flex-1 ${cls.body}`}>{w.summary}</p>
                <ul className="mt-4 flex flex-wrap gap-2">
                  {w.tags.map((t) => (
                    <li key={t} className={cls.tag}>
                      {t}
                    </li>
                  ))}
                </ul>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* 4. About: last, for readers who want the background story after the work itself. */}
      <section data-component="About" aria-labelledby="about" className={cls.section}>
        <div className="max-w-[68ch]">
          <h2 id="about" className={cls.h2}>
            About
          </h2>
          <p className={`mt-4 ${cls.body}`}>
            I just like programming. I like making cool, fancy things, and I still build games and graphics
            experiments on my own time. Lately my focus is on agentic coding pipelines: I'm experimenting with
            evaluation loops that check AI-written code for quality, for whether it matches the spec, and for how
            to test it.
          </p>
        </div>
      </section>
    </main>
  );
}
