import { useRef, type MouseEvent } from "react";
import { isPlainLeftClick } from "./isPlainLeftClick";
import { Lightbox } from "./Lightbox";
import { cls, focusRing } from "./ui";

type Props = {
  src: string;
  alt: string;
  width: number;
  height: number;
  className: string;
};

export function ZoomableImage({ src, alt, width, height, className }: Props) {
  const lightbox = useRef<HTMLDialogElement>(null);

  function openLightbox(event: MouseEvent) {
    if (!isPlainLeftClick(event)) return;

    event.preventDefault();
    lightbox.current?.showModal();
  }

  return (
    <>
      {/* A link, so that without JS a click still opens the image file. */}
      <a
        data-component="ZoomableImage"
        href={src}
        className={`block cursor-zoom-in rounded-md ${focusRing}`}
        onClick={openLightbox}
      >
        <img src={src} alt={alt} width={width} height={height} loading="lazy" className={className} />
      </a>

      <Lightbox ref={lightbox} label={alt}>
        {/* Lazy, or the browser downloads it while the lightbox is still closed. */}
        <img src={src} alt={alt} width={width} height={height} loading="lazy" className={cls.lightboxImage} />
      </Lightbox>
    </>
  );
}
