import type { ContentImage } from "../lib/content.server";
import { cls } from "./ui";
import { ZoomableImage } from "./ZoomableImage";

type Props = {
  images: ContentImage[];
};

export function ImageGallery({ images }: Props) {
  if (images.length === 0) return null;

  const layout = chooseLayout(images);

  return (
    <ul data-component="ImageGallery" className={`mt-5 ${layout.grid}`}>
      {images.map((image) => (
        <li key={image.src} className="min-w-0">
          <ZoomableImage {...image} className={layout.image} />
        </li>
      ))}
    </ul>
  );
}

function chooseLayout(images: ContentImage[]) {
  const allPortrait = images.every((image) => image.height > image.width);
  if (allPortrait) return { grid: cls.galleryPortrait, image: cls.cardImage };

  const isTiledRow = images.length > 1;
  if (isTiledRow) return { grid: cls.galleryLandscape, image: cls.cardTile };

  return { grid: "grid", image: cls.cardImage };
}
