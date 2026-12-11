export type Target = {
  component: string;
  position?: number;
};

// SHOTS="home=Hero experience_htc=HackathonCard:3,ImageGallery experience_wrainbo"
// Pages are separated by spaces. ":3" means the third one on the page. No "=" means the whole page.
export function readShotPlan() {
  const entries = (process.env.SHOTS ?? "").split(/\s+/).filter(Boolean);

  return new Map(entries.map(parseEntry));
}

function parseEntry(entry: string): [string, Target[]] {
  const [pageName, components = ""] = entry.split("=");
  const targets = components.split(",").filter(Boolean).map(parseTarget);

  return [pageName, targets];
}

function parseTarget(text: string): Target {
  const [component, position] = text.split(":");

  return { component, position: position ? Number(position) : undefined };
}
