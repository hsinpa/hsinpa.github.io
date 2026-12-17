import { Link } from "react-router";
import type { CompanyProject } from "../lib/content.server";
import { ImageGallery } from "./ImageGallery";
import { InlineLinks } from "./InlineLinks";
import { ProjectLinks } from "./ProjectLinks";
import { cls, focusRing } from "./ui";
import { ZoomableImage } from "./ZoomableImage";

function Tags({ project }: { project: CompanyProject }) {
  return (
    <ul className="mt-4 flex flex-wrap gap-2">
      {project.tags.map((t) => (
        <li key={t} className={cls.tag}>
          {t}
        </li>
      ))}
      {project.status && <li className={cls.tagNeutral}>{project.status}</li>}
    </ul>
  );
}

// A project with a layer-3 page: a primary "Read more" button makes the write-up the obvious next
// click; the cover sits beside the text, like other cards' covers (UI_DESIGN.md §4 "Feature card").
// Listed before the other cards.
function FeatureCard({ project, href }: { project: CompanyProject; href: string }) {
  const images = [
    ...(project.cover && project.coverSize
      ? [{ ...project.coverSize, src: project.cover, alt: `${project.title} screenshot` }]
      : []),
    ...project.images,
  ];

  return (
    <article
      data-component="FeatureCard"
      className={`${cls.cardStatic} grid gap-5 ${images.length > 0 ? "md:grid-cols-[1fr_200px]" : ""}`}
    >
      {images.length > 0 && (
        <ul className="grid gap-3 md:order-last">
          {images.map((image) => (
            <li key={image.src}>
              <ZoomableImage {...image} className={cls.thumb} />
            </li>
          ))}
        </ul>
      )}
      <div className="min-w-0">
        <div className="flex flex-col md:flex-row md:items-baseline md:justify-between md:gap-4">
          <h3 className={cls.h3}>
            <Link to={href} className={`hover:text-accent ${focusRing}`}>
              {project.title}
            </Link>
          </h3>
          <span className={`shrink-0 ${cls.monoMeta}`}>{project.period}</span>
        </div>
        {project.role && <p className={`mt-1 ${cls.meta}`}>{project.role}</p>}
        <p className={`mt-3 ${cls.body}`}>{project.summary}</p>
        <Tags project={project} />
        <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2">
          <Link to={href} className={cls.buttonPrimary}>
            Read more <span aria-hidden="true">→</span>
          </Link>
          {project.links && <ProjectLinks links={project.links} className="" />}
        </div>
      </div>
    </article>
  );
}

export function ProjectCard({ project }: { project: CompanyProject }) {
  if (project.href) return <FeatureCard project={project} href={project.href} />;
  return (
    <article data-component="ProjectCard" className={`${cls.cardStatic} grid gap-5 ${project.cover ? "md:grid-cols-[1fr_200px]" : ""}`}>
      {project.cover && project.coverSize && (
        <div className="md:order-last">
          <ZoomableImage
            src={project.cover}
            alt={`${project.title} screenshot`}
            width={project.coverSize.width}
            height={project.coverSize.height}
            className={project.coverOrientation === "portrait" ? cls.thumbPortrait : cls.thumb}
          />
        </div>
      )}
      <div className="min-w-0">
        <div className="flex flex-col md:flex-row md:items-baseline md:justify-between md:gap-4">
          <h3 className={cls.h3}>{project.title}</h3>
          <span className={`shrink-0 ${cls.monoMeta}`}>{project.period}</span>
        </div>
        {project.role && <p className={`mt-1 ${cls.meta}`}>{project.role}</p>}
        <p className={`mt-3 ${cls.body}`}>{project.summary}</p>
        {project.bullets && project.bullets.length > 0 && (
          <ul className={`mt-3 pl-6 list-disc space-y-2 marker:text-muted ${cls.body}`}>
            {project.bullets.map((b) => (
              <li key={b}>
                <InlineLinks text={b} />
              </li>
            ))}
          </ul>
        )}
        <Tags project={project} />
        {project.links && <ProjectLinks links={project.links} />}
        <ImageGallery images={project.images} />
        {project.related && (
          <aside className={`mt-5 ${cls.callout}`}>
            <p className={cls.eyebrow}>Side project</p>
            <Link to={project.related.href} className={`mt-1 inline-block font-semibold ${cls.link}`}>
              {project.related.title} →
            </Link>
            <p className={`mt-1 ${cls.body}`}>{project.related.summary}</p>
          </aside>
        )}
      </div>
    </article>
  );
}

export function CardList({ cards }: { cards: CompanyProject[] }) {
  return (
    <ul className="mt-6 flex flex-col gap-8">
      {cards.map((card) => (
        <li key={card.title}>
          <ProjectCard project={card} />
        </li>
      ))}
    </ul>
  );
}
