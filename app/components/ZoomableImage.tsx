import { useRef } from "react";
import { cls, focusRing } from "./ui";

type Props = {
  src: string;
  alt: string;
  width: number;
  height: number;
  className: string;
};

// An image that opens full size in an overlay on the same page (UI_DESIGN.md §5 "Figure").
// Closes with Esc or a click anywhere (on the image or outside it). Without JS it is a plain
// link to the image file.
export function ZoomableImage({ src, alt, width, height, className }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);

  return (
    <>
      <a
        href={src}
        className={`block cursor-zoom-in rounded-md ${focusRing}`}
        onClick={(e) => {
          if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return; // keep "open in new tab"
          e.preventDefault();
          dialog.current?.showModal();
        }}
      >
        <img src={src} alt={alt} width={width} height={height} loading="lazy" className={className} />
      </a>
      <dialog
        ref={dialog}
        aria-label={alt}
        className={`cursor-zoom-out ${cls.lightbox}`}
        onClick={() => dialog.current?.close()} // any click closes: on the image or the backdrop
      >
        <img src={src} alt={alt} width={width} height={height} className={cls.lightboxImage} />
      </dialog>
    </>
  );
}
