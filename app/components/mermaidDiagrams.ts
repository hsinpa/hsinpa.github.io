import type { Mermaid, MermaidConfig } from "mermaid";

// The site's palette (UI_DESIGN.md §2) as hex values, because Mermaid can't read CSS variables.
const MERMAID_CONFIG: MermaidConfig = {
  startOnLoad: false,
  theme: "base",
  fontFamily: "Inter, ui-sans-serif, sans-serif",
  flowchart: { nodeSpacing: 28, rankSpacing: 36, padding: 10 },
  themeVariables: {
    fontSize: "14px", // caption size (UI_DESIGN.md §3)
    primaryColor: "#ffffff", // paper
    primaryBorderColor: "#e4e4e7", // line
    primaryTextColor: "#18181b", // ink
    lineColor: "#1d4ed8", // accent
    clusterBkg: "#ffffff",
    clusterBorder: "#e4e4e7",
    edgeLabelBackground: "#ffffff",
    dropShadow: "none",
  },
};

const SMALLEST_READABLE_SCALE = 0.85;

export async function renderMermaidDiagrams(root: HTMLElement, signal: AbortSignal) {
  const boxes = Array.from(root.querySelectorAll<HTMLElement>(".mermaid"));
  if (boxes.length === 0) return;

  const { default: mermaid } = await import("mermaid");
  mermaid.initialize(MERMAID_CONFIG);

  // Mermaid's block diagrams call JSON.stringify on <html>, which fails on the circular data React attaches to it.
  Object.assign(document.documentElement, { toJSON: () => undefined });

  // Mermaid measures the labels while rendering, so the web font must be loaded first.
  await document.fonts.ready;

  for (const [index, box] of boxes.entries()) {
    if (signal.aborted) return;

    await renderDiagram(mermaid, box, `mermaid-${index}-${Date.now()}`, signal);
  }
}

async function renderDiagram(mermaid: Mermaid, box: HTMLElement, id: string, signal: AbortSignal) {
  const source = box.querySelector("code")?.textContent;
  if (!source) return;

  try {
    const { svg } = await mermaid.render(id, source);
    if (signal.aborted) return;

    box.innerHTML = svg;
    keepTextReadable(box);
  } catch {
    // The source stays visible as a code block.
  }
}

function keepTextReadable(box: HTMLElement) {
  const diagram = box.querySelector("svg");
  if (!diagram) return;

  const naturalWidth = diagram.viewBox.baseVal.width;
  diagram.style.minWidth = `${naturalWidth * SMALLEST_READABLE_SCALE}px`;
}
