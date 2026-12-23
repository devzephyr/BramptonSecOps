// Checks the UI rules that a pattern can catch. Run: node scripts/ui-lint.mjs
// Scope: app code under src/, index.html, and the playbook steps the app shows.
// src/components/ui holds the shared primitives (button and badge themes,
// overlays) and is left to its own rules.
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ROOTS = ["src", "index.html", path.join("content", "verify_playbooks.json")];
const SKIP_DIRS = new Set(["node_modules", ".next", "dist", path.join("src", "components", "ui")]);
const EXTENSIONS = new Set([".ts", ".tsx", ".css", ".html", ".svg"]);

const RULES = [
  { label: "all caps", re: /\buppercase\b|text-transform:\s*uppercase|font-variant(-caps)?:\s*(all-)?small-caps/ },
  { label: "gradient", re: /gradient\(|\bbg-(linear|radial|conic|gradient)-|\b(from|via|to)-(?:[a-z]+-\d{2,3}|primary|accent|transparent)\b/ },
  // A glow is a shadow with no offset or a coloured shadow. Plain elevation shadows stay.
  { label: "glow", re: /\b(?:drop-)?shadow-(?!(?:2xs|xs|sm|md|lg|xl|2xl|inner|none)\b)[a-z]+-\d{2,3}\b|\b(?:drop-)?shadow-\[0_0_|\btext-shadow\b|text-shadow:|box-shadow:\s*(?:inset\s+)?0(?:px)?\s+0(?:px)?\s+\d|drop-shadow\(\s*0(?:px)?\s+0(?:px)?\s+\d/ },
  { label: "pulsing dot", re: /\banimate-(?:pulse|ping)\b|@keyframes\s+(?:pulse|ping|glow)/ },
  { label: "coloured left border", re: /\bborder-l-(?:\d|\[)|\bborder-l-(?!0\b)[a-z]+(?:-\d{2,3})?\b|border-left(?:-color)?:/ },
  { label: "IconSparkles", re: /\b(?:Icon)?Sparkles(?:Icon)?\b/ },
  { label: "eyebrow label", re: /\beyebrow\b|\btracking-(?:wide|wider|widest|\[0\.[1-9])/ },
  { label: "zero-padded numbering", re: />\s*0[1-9]\s*</ },
  // Words joined by a separator. A run of bullets is a masked number, not a separator.
  { label: "words joined by a separator", re: /(?<!•)[·](?!•)|(?<!•)•(?!•)|&middot;|\\u00b7|join\(\s*["'`]\s*[|·•]\s*["'`]\s*\)|\{\s*["'`]\s*\|\s*["'`]\s*\}/ },
  // A quoted dash on its own ("—") marks an empty value, not copy.
  { label: "em dash in copy", re: /(?<!["'`])(?:—|&mdash;|\\u2014)|(?:—|&mdash;|\\u2014)(?!["'`])/ },
];

const ALLOW = [
  // Tracking classes that space out machine text (codes) are fine.
  { label: "eyebrow label", re: /font-mono[^"]*tracking-|tracking-[^"]*font-mono/ },
  // Comment lines are not copy.
  { label: "em dash in copy", re: /^\s*(?:\/\/|\/?\*|\{\/\*|<!--)/ },
];

function paddedSvgNumbers(text) {
  // <text> labels often sit on their own line, so match the whole element.
  const hits = [];
  for (const m of text.matchAll(/<text\b[^>]*>([\s\S]*?)<\/text>/g)) {
    if (/(?<![\d.])0\d/.test(m[1].replace(/<[^>]*>/g, ""))) {
      hits.push(text.slice(0, m.index).split("\n").length);
    }
  }
  return hits;
}

async function* files(target) {
  const full = path.join(repoRoot, target);
  let entries;
  try {
    entries = await readdir(full, { withFileTypes: true });
  } catch {
    yield full;
    return;
  }
  for (const entry of entries) {
    const rel = path.join(target, entry.name);
    if (entry.isDirectory()) {
      if (SKIP_DIRS.has(entry.name) || SKIP_DIRS.has(rel)) continue;
      yield* files(rel);
    } else if (EXTENSIONS.has(path.extname(entry.name))) {
      yield path.join(repoRoot, rel);
    }
  }
}

function nestedDialogs(text) {
  // A Dialog, AlertDialog, Sheet or Drawer opened inside another one in the same file.
  const open = /<(Dialog|AlertDialog|Sheet|Drawer)(?=[\s>])/g;
  const close = /<\/(Dialog|AlertDialog|Sheet|Drawer)>/g;
  const events = [];
  for (const m of text.matchAll(open)) events.push({ at: m.index, kind: "open" });
  for (const m of text.matchAll(close)) events.push({ at: m.index, kind: "close" });
  events.sort((a, b) => a.at - b.at);
  let depth = 0;
  const hits = [];
  for (const event of events) {
    if (event.kind === "open") {
      depth += 1;
      if (depth > 1) hits.push(text.slice(0, event.at).split("\n").length);
    } else {
      depth = Math.max(0, depth - 1);
    }
  }
  return hits;
}

const hits = [];
for (const root of ROOTS) {
  for await (const file of files(root)) {
    let text;
    try {
      text = await readFile(file, "utf8");
    } catch {
      continue;
    }
    const rel = path.relative(repoRoot, file);
    text.split(/\r?\n/).forEach((line, index) => {
      for (const rule of RULES) {
        if (!rule.re.test(line)) continue;
        if (ALLOW.some((allow) => allow.label === rule.label && allow.re.test(line))) continue;
        hits.push(`${rel}:${index + 1}: ${rule.label}: ${line.trim().slice(0, 120)}`);
      }
    });
    for (const line of paddedSvgNumbers(text)) hits.push(`${rel}:${line}: zero-padded number in SVG text`);
    if (file.endsWith(".tsx")) {
      for (const line of nestedDialogs(text)) hits.push(`${rel}:${line}: nested modal`);
    }
  }
}

if (hits.length > 0) {
  for (const hit of hits) console.error(hit);
  console.error(`ui-lint: ${hits.length} problem(s)`);
  process.exit(1);
}
console.log("ui-lint: no problems");
