import type { LoaderFunctionArgs } from "react-router";
import { getTextFile } from "../lib/agentText.server";

// Every plain-text file for AI agents, written to build/client at build time (PAGE_DESIGN.md §5).
export async function loader({ url }: LoaderFunctionArgs) {
  const file = getTextFile(url.pathname);
  if (!file) throw new Response("Not Found", { status: 404 });

  return new Response(file.body, {
    headers: { "Content-Type": `${file.type}; charset=utf-8` },
  });
}
