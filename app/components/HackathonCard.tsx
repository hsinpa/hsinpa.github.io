import { Link } from "react-router";
import type { ContentImage, Hackathon } from "../lib/content.server";
import { ImageGallery } from "./ImageGallery";
import { InlineLinks } from "./InlineLinks";
import { ProjectLinks } from "./ProjectLinks";
import { cls, focusRing } from "./ui";
import { ZoomableImage } from "./ZoomableImage";

export function HackathonCard({ hackathon }: { hackathon: Hackathon }) {
  const { title, period, summary, bullets, tags, images, links, company } = hackathon;

  const sideImage = findSideImage(images);
  const galleryImages = sideImage ? [] : images;
  const columns = sideImage ? "md:grid-cols-[1fr_200px]" : "";

  return (
    <article data-component="HackathonCard" className={`${cls.cardStatic} grid gap-5 ${columns}`}>
      {sideImage && (
        <div className="md:order-last">
          <ZoomableImage {...sideImage} className={cls.thumb} />
        </div>
      )}

      <div className="min-w-0">
        <div className="flex flex-col md:flex-row md:items-baseline md:justify-between md:gap-4">
          <h3 className={cls.h3}>{title}</h3>
          <span className={`shrink-0 ${cls.monoMeta}`}>{period}</span>
        </div>

        {company && (
          <p className={`mt-1 ${cls.meta}`}>
            With colleagues at{" "}
            <Link to={company.href} className={`underline underline-offset-4 hover:text-ink ${focusRing}`}>
              {company.label}
            </Link>
          </p>
        )}

        <p className={`mt-3 ${cls.body}`}>{summary}</p>

        {bullets && bullets.length > 0 && (
          <ul className={`mt-3 pl-6 list-disc space-y-2 marker:text-muted ${cls.body}`}>
            {bullets.map((bullet) => (
              <li key={bullet}>
                <InlineLinks text={bullet} />
              </li>
            ))}
          </ul>
        )}

        {tags.length > 0 && (
          <ul className="mt-4 flex flex-wrap gap-2">
            {tags.map((tag) => (
              <li key={tag} className={cls.tag}>
                {tag}
              </li>
            ))}
          </ul>
        )}

        <ImageGallery images={galleryImages} />

        {links && <ProjectLinks links={links} />}
      </div>
    </article>
  );
}

function findSideImage(images: ContentImage[]) {
  const [firstImage] = images;
  const isOnlyImage = images.length === 1;

  if (isOnlyImage && firstImage.width >= firstImage.height) return firstImage;
}
