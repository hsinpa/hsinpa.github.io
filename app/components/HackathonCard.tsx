import type { Hackathon } from "../lib/content.server";
import { ProjectLinks } from "./ProjectLinks";
import { cls } from "./ui";
import { ImageGallery } from "./ImageGallery";
import { InlineLinks } from "./InlineLinks";
import { ZoomableImage } from "./ZoomableImage";

// A hackathon or game jam: title, year, one line, tags, then its photos or screenshots.
// One landscape image sits on the right like a project cover; several go in a row below.
// Used on layer-2 company pages (hackathons done with colleagues) and later on /projects.
export function HackathonCard({ hackathon }: { hackathon: Hackathon }) {
  const { title, period, summary, bullets, tags, images, links } = hackathon;
  const single = images.length === 1 && images[0].width >= images[0].height ? images[0] : undefined;
  return (
    <article className={`${cls.cardStatic} grid gap-5 ${single ? "md:grid-cols-[1fr_200px]" : ""}`}>
      {single && (
        <div className="md:order-last">
          <ZoomableImage {...single} className={cls.thumb} />
        </div>
      )}
      <div className="min-w-0">
      <div className="flex flex-col md:flex-row md:items-baseline md:justify-between md:gap-4">
        <h3 className={cls.h3}>{title}</h3>
        <span className={`shrink-0 ${cls.monoMeta}`}>{period}</span>
      </div>
      <p className={`mt-3 ${cls.body}`}>{summary}</p>
      {bullets && bullets.length > 0 && (
        <ul className={`mt-3 pl-6 list-disc space-y-2 marker:text-muted ${cls.body}`}>
          {bullets.map((b) => (
            <li key={b}>
              <InlineLinks text={b} />
            </li>
          ))}
        </ul>
      )}
      <ul className="mt-4 flex flex-wrap gap-2">
        {tags.map((t) => (
          <li key={t} className={cls.tag}>
            {t}
          </li>
        ))}
      </ul>
      {!single && <ImageGallery images={images} />}
      {links && <ProjectLinks links={links} />}
      </div>
    </article>
  );
}
