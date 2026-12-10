import type { ContentImage } from "../lib/content.server";
import { cls } from "./ui";
import { ZoomableImage } from "./ZoomableImage";

// A row of images inside a card, each opening full size in the lightbox.
// Phone screenshots (all portrait) sit 3 per row, 5 from sm:; other images 1 per row, 2 from sm:,
// as same-size 16:9 tiles so the row lines up (the lightbox shows the whole image).
// tileSingle: one landscape image stays a half-width tile (feature card) instead of filling the card.
export function ImageGallery({ images, tileSingle = false }: { images: ContentImage[]; tileSingle?: boolean }) {
  if (images.length === 0) return null;
  const portrait = images.every((img) => img.height > img.width);
  const tiled = !portrait && (images.length > 1 || tileSingle);
  const grid = portrait ? cls.galleryPortrait : tiled ? cls.galleryLandscape : "grid";
  return (
    <ul className={`mt-5 ${grid}`}>
      {images.map((img) => (
        <li key={img.src} className="min-w-0">
          <ZoomableImage {...img} className={tiled ? cls.cardTile : cls.cardImage} />
        </li>
      ))}
    </ul>
  );
}
