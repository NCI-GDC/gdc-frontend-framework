// Source maps are uploaded to Datadog and intentionally not deployed.
// Drop the trailing sourceMappingURL comment so browsers don't request
// (and 404 on) the missing map files in DevTools. Only the comment at the
// end of the file is removed, so code line numbers are unchanged. The
// Datadog debug ID lookup snippet is self-contained and not affected.
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const root = join(process.cwd(), ".next", "static");

function walk(dir) {
  const out = [];
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) out.push(...walk(p));
    else if (e.name.endsWith(".js")) out.push(p);
  }
  return out;
}

const TRAILING_COMMENT = /(?:^|\n)\/\/# sourceMappingURL=\S+\s*$/;

let stripped = 0;
for (const p of walk(root)) {
  const src = readFileSync(p, "utf8");
  if (TRAILING_COMMENT.test(src)) {
    writeFileSync(p, src.replace(TRAILING_COMMENT, ""));
    stripped++;
  }
}

console.log(`Stripped source map comments from ${stripped} files`);
