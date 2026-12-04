// Turbopack emits source paths prefixed with a [project] placeholder for
// the workspace root (e.g. turbopack:///[project]/packages/...). Datadog
// keeps that prefix in repository file links, so rewrite the sources to
// repository-relative paths before upload. The mappings block references
// sources by index, so only the sources array is modified.
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const PREFIX = "turbopack:///[project]/";
const root = join(process.cwd(), ".next", "static", "chunks");

function collectMaps(dir) {
  const out = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...collectMaps(p));
    else if (entry.name.endsWith(".js.map")) out.push(p);
  }
  return out;
}

let rewritten = 0;
for (const p of collectMaps(root)) {
  const map = JSON.parse(readFileSync(p, "utf8"));
  if (!Array.isArray(map.sources)) continue;
  let changed = false;
  map.sources = map.sources.map((s) => {
    if (typeof s === "string" && s.startsWith(PREFIX)) {
      changed = true;
      return s.slice(PREFIX.length);
    }
    return s;
  });
  if (changed) {
    writeFileSync(p, JSON.stringify(map));
    rewritten++;
  }
}

console.log(`Rewrote source paths in ${rewritten} sourcemaps`);
