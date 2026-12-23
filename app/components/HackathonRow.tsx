import type { Hackathon } from "../lib/content.server";
import { HackathonBullets, HackathonCompany, HackathonTags } from "./HackathonParts";
import { ImageGallery } from "./ImageGallery";
import { ProjectLinks } from "./ProjectLinks";
import { cls } from "./ui";

export function HackathonRow({ hackathon }: { hackathon: Hackathon }) {
  const { title, period, summary, bullets, tags, images, links, company } = hackathon;

  const [thumbnail] = images;
  const textWidth = thumbnail ? "" : "col-span-2";

  return (
    <details data-component="HackathonRow" className="group">
      <summary className={cls.rowSummary}>
        <span className={`hidden md:block ${cls.monoMeta}`}>{period}</span>

        <div className={`min-w-0 ${textWidth}`}>
          <span className={`md:hidden ${cls.monoMeta}`}>{period}</span>
          <h3 className="font-semibold leading-6 text-ink">{title}</h3>
          <p className={`mt-0.5 line-clamp-2 group-open:hidden md:line-clamp-1 print:hidden ${cls.caption}`}>{summary}</p>
        </div>

        {thumbnail && (
          <img
            src={thumbnail.src}
            alt=""
            width={thumbnail.width}
            height={thumbnail.height}
            loading="lazy"
            className={cls.thumb}
          />
        )}

        <span aria-hidden="true" className={cls.toggleArrow}>
          ›
        </span>
      </summary>

      <div className={cls.rowPanel}>
        <p className={cls.body}>{summary}</p>
        <HackathonCompany company={company} />
        <HackathonBullets bullets={bullets} />
        <HackathonTags tags={tags} />
        <ImageGallery images={images} />
        {links && <ProjectLinks links={links} />}
      </div>
    </details>
  );
}
