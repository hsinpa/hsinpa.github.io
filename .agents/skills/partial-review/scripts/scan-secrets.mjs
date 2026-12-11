// Usage: node scan-secrets.mjs <base>   or   node scan-secrets.mjs -- <targets>
import { spawnSync } from "node:child_process";

const SECRET_PATTERN =
  "passw(or)?d|secret|api[_-]?key|token|private key|AKIA[0-9A-Z]{16}|gh[pousr]_[0-9A-Za-z]{20}|sk-[0-9A-Za-z_-]{20}";
const NOT_LOCKFILE = ":!pnpm-lock.yaml";

const [firstArgument, ...targets] = process.argv.slice(2);
const isTargetMode = firstArgument === "--";

if (!firstArgument || (isTargetMode && targets.length === 0)) {
  throw new Error("Give <base>, or -- <targets>");
}

printList("Staged files", findInStagedFiles(targets));

if (!isTargetMode) {
  const unpushedCommits = `${firstArgument}..HEAD`;

  printList("Unpushed commits", findInCommits(unpushedCommits));
  printList("Ignored files that were committed", findIgnoredFiles(unpushedCommits));
}

function findInStagedFiles(paths) {
  const matches = git(["grep", "--cached", "-nIiE", SECRET_PATTERN, "--", ...paths, NOT_LOCKFILE]);

  // "file:line:text" -> "file:line", so the value itself is never printed
  return matches.map((match) => match.split(":").slice(0, 2).join(":"));
}

function findInCommits(range) {
  return git([
    "log", "--diff-filter=d", "--name-only", "--format=commit %h",
    "-i", `-G${SECRET_PATTERN}`, range, "--", NOT_LOCKFILE,
  ]);
}

function findIgnoredFiles(range) {
  const addedFiles = git(["log", "--diff-filter=A", "--name-only", "--format=", range]);
  const uniqueFiles = [...new Set(addedFiles)];

  return git(["check-ignore", "--no-index", "--stdin"], uniqueFiles.join("\n"));
}

function git(args, input = "") {
  const result = spawnSync("git", args, { input, encoding: "utf8", maxBuffer: 100 * 1024 * 1024 });

  // git grep and git check-ignore exit with 1 when they find nothing
  const hasFailed = result.error || result.status > 1;
  if (hasFailed) throw new Error(`git ${args[0]} failed: ${result.error ?? result.stderr}`);

  return result.stdout.split("\n").filter(Boolean);
}

function printList(title, lines) {
  console.log(`## ${title}: ${lines.length === 0 ? "nothing found" : ""}`);

  for (const line of lines) console.log(line);
}
