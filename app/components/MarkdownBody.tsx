import { useEffect, useRef, type MouseEvent } from "react";
import { isPlainLeftClick } from "./isPlainLeftClick";
import { Lightbox } from "./Lightbox";
import { renderMermaidDiagrams } from "./mermaidDiagrams";
import { cls } from "./ui";

// The HTML comes from content.server.ts at build time, so its figures and videos can't be React components.
export function MarkdownBody({ html, className }: { html: string; className: string }) {
  const body = useRef<HTMLDivElement>(null);
  const lightbox = useRef<HTMLDialogElement>(null);
  const lightboxImage = useRef<HTMLImageElement>(null);

  useEffect(() => {
    if (!body.current) return;

    const controller = new AbortController();
    renderMermaidDiagrams(body.current, controller.signal);

    return () => controller.abort();
  }, [html]);

  function openLightbox(image: HTMLImageElement) {
    if (!lightbox.current || !lightboxImage.current) return;

    lightboxImage.current.src = image.src;
    lightboxImage.current.alt = image.alt;

    lightbox.current.setAttribute("aria-label", image.alt);
    lightbox.current.showModal();
  }

  function handleClick(event: MouseEvent) {
    if (!isPlainLeftClick(event)) return;

    const clicked = event.target as HTMLElement;
    const videoLink = clicked.closest<HTMLAnchorElement>("a[data-youtube]");
    const figureImage = clicked.closest("a[data-zoom]")?.querySelector("img");

    if (videoLink) {
      event.preventDefault();
      playYoutubeVideo(videoLink);
    } else if (figureImage) {
      event.preventDefault();
      openLightbox(figureImage);
    }
  }

  return (
    <>
      <div
        data-component="MarkdownBody"
        ref={body}
        className={`markdown ${className}`}
        dangerouslySetInnerHTML={{ __html: html }}
        onClick={handleClick}
      />

      <Lightbox ref={lightbox}>
        <img ref={lightboxImage} alt="" className={cls.lightboxImage} />
      </Lightbox>
    </>
  );
}

function playYoutubeVideo(link: HTMLAnchorElement) {
  const player = document.createElement("iframe");
  const { youtube: id, start } = link.dataset;

  player.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1${start ? `&start=${start}` : ""}`;
  player.title = link.dataset.title ?? "YouTube video";
  player.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
  player.allowFullscreen = true;

  link.replaceWith(player);
}
