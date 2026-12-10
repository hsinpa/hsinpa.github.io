import type { MermaidConfig } from "mermaid";
import { useEffect, useRef } from "react";
import { cls } from "./ui";

// Diagram theme in the site's palette (UI_DESIGN.md §2, §5 "Mermaid diagram"). Mermaid needs hex values.
const MERMAID_CONFIG: MermaidConfig = {
  startOnLoad: false,
  theme: "base",
  fontFamily: "Inter, ui-sans-serif, sans-serif",
  themeVariables: {
    primaryColor: "#ffffff", // paper: node fill
    primaryBorderColor: "#e4e4e7", // line
    primaryTextColor: "#18181b", // ink
    lineColor: "#1d4ed8", // accent: edges and arrows
    clusterBkg: "#ffffff",
    clusterBorder: "#e4e4e7",
    edgeLabelBackground: "#ffffff",
    dropShadow: "none", // borders, not shadows (UI_DESIGN.md §3)
  },
};

// Markdown HTML rendered at build time (content.server.ts runs only during prerender; nothing runs
// on GitHub Pages) with the image lightbox added to its figures.
// Each figure is a link to its image (data-zoom), so without JS a click still opens the file.
// With JS one shared dialog shows the image full size, like ZoomableImage (UI_DESIGN.md §5 "Figure").
export function MarkdownBody({ html, className }: { html: string; className: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const full = useRef<HTMLImageElement>(null);
  const root = useRef<HTMLDivElement>(null);

  // Mermaid blocks: imported only when the page has one, then each source is replaced by its SVG.
  useEffect(() => {
    const boxes = Array.from(root.current?.querySelectorAll<HTMLElement>(".mermaid") ?? []);
    if (boxes.length === 0) return;
    let cancelled = false;
    import("mermaid").then(async ({ default: mermaid }) => {
      mermaid.initialize(MERMAID_CONFIG);
      await document.fonts.ready; // labels are measured while rendering: the web font must be there first
      for (const [i, box] of boxes.entries()) {
        const source = box.querySelector("code")?.textContent;
        if (cancelled || !source) continue;
        try {
          const { svg } = await mermaid.render(`mermaid-${i}-${Date.now()}`, source);
          if (cancelled) continue;
          box.innerHTML = svg;
          // On narrow screens scroll inside the box instead of shrinking the text until it is unreadable.
          const el = box.querySelector("svg");
          if (el) el.style.minWidth = `${el.viewBox.baseVal.width * 0.85}px`;
        } catch {
          // Leave the source as a code block if the diagram fails to render.
        }
      }
    });
    return () => {
      cancelled = true;
    };
  }, [html]);

  return (
    <>
      <div
        ref={root}
        className={`markdown ${className}`}
        dangerouslySetInnerHTML={{ __html: html }}
        onClick={(e) => {
          if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return; // keep "open in new tab"
          const video = (e.target as HTMLElement).closest<HTMLAnchorElement>("a[data-youtube]");
          if (video) {
            // YouTube facade: load the player only now (UI_DESIGN.md §5 "Embed").
            e.preventDefault();
            const iframe = document.createElement("iframe");
            iframe.src = `https://www.youtube-nocookie.com/embed/${video.dataset.youtube}?autoplay=1`;
            iframe.title = video.dataset.title ?? "YouTube video";
            iframe.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
            iframe.allowFullscreen = true;
            video.replaceWith(iframe);
            return;
          }
          const img = (e.target as HTMLElement).closest("a[data-zoom]")?.querySelector("img");
          if (!img || !dialog.current || !full.current) return;
          e.preventDefault();
          full.current.src = img.src;
          full.current.alt = img.alt;
          dialog.current.setAttribute("aria-label", img.alt);
          dialog.current.showModal();
        }}
      />
      <dialog
        ref={dialog}
        className={`cursor-zoom-out ${cls.lightbox}`}
        onClick={() => dialog.current?.close()} // any click closes: on the image or the backdrop
      >
        <img ref={full} alt="" className={cls.lightboxImage} />
      </dialog>
    </>
  );
}
