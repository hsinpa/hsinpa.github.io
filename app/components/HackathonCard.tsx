import type { ContentImage, Hackathon } from "../lib/content.server";
import { HackathonBullets, HackathonCompany, HackathonTags } from "./HackathonParts";
import { ImageGallery } from "./ImageGallery";
import { ProjectLinks } from "./ProjectLinks";
import { cls, focusRing } from "./ui";
import { ZoomableImage } from "./ZoomableImage";

type Props = {
  hackathon: Hackathon;
  collapsed?: boolean; // keeps the bullets and all but the first image behind a toggle
};

export function HackathonCard({ hackathon, collapsed = false }: Props) {
  const { title, period, summary, bullets, tags, images, links, company } = hackathon;

  const sideImage = collapsed ? images[0] : findSideImage(images);
  const galleryImages = images.filter((image) => image !== sideImage);
  const columns = sideImage ? "md:grid-cols-[1fr_200px]" : "";

  return (
    <article data-component="HackathonCard" className={`${cls.cardStatic} grid gap-5 ${columns}`}>
      {sideImage && (
        <div className="md:order-1">
          <ZoomableImage {...sideImage} className={cls.thumb} />
        </div>
      )}

      <div className="min-w-0">
        <div className="flex flex-col md:flex-row md:items-baseline md:justify-between md:gap-4">
          <h3 className={cls.h3}>{title}</h3>
          <span className={`shrink-0 ${cls.monoMeta}`}>{period}</span>
        </div>

        <HackathonCompany company={company} />

        <p className={`mt-3 ${cls.body}`}>{summary}</p>

        {!collapsed && <HackathonBullets bullets={bullets} />}
        <HackathonTags tags={tags} />
        {!collapsed && <ImageGallery images={galleryImages} />}

        {links && <ProjectLinks links={links} />}
      </div>

      {collapsed && (
        <details className="group min-w-0 md:order-2 md:col-span-full">
          <summary
            className={`inline-flex cursor-pointer list-none items-center gap-2 rounded-md py-2.5 text-sm font-medium text-ink hover:text-accent [&::-webkit-details-marker]:hidden ${focusRing}`}
          >
            Details and photos
            <span aria-hidden="true" className={cls.toggleArrow}>
              ›
            </span>
          </summary>

          <HackathonBullets bullets={bullets} />
          <ImageGallery images={galleryImages} />
        </details>
      )}
    </article>
  );
}

function findSideImage(images: ContentImage[]) {
  const [firstImage] = images;
  const isOnlyImage = images.length === 1;

  if (isOnlyImage && firstImage.width >= firstImage.height) return firstImage;
}
