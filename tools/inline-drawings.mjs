// Copies each drawing in /drawings into the pages that ask for it.
//
//   node tools/inline-drawings.mjs
//
// A page asks for a drawing with a pair of markers:
//   <!-- drawing:fse24 -->
//   <!-- /drawing -->
// Everything between the markers is replaced with drawings/fse24.svg, so running this
// again after a drawing changes is safe. Drawings are inlined (not <img>) so that the
// page's CSS colours, dark mode and the trace animation reach inside them.

import { readFileSync, writeFileSync, readdirSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const marker = /(<!-- drawing:([\w-]+) -->)[\s\S]*?(<!-- \/drawing -->)/g;
let changed = 0;

for (const page of readdirSync(root).filter((f) => f.endsWith(".html"))) {
    const path = join(root, page);
    const before = readFileSync(path, "utf8");
    const after = before.replace(marker, (_, open, name, close) => {
        const svg = join(root, "drawings", name + ".svg");
        if (!existsSync(svg)) throw new Error(`${page}: no drawings/${name}.svg`);
        return `${open}\n${readFileSync(svg, "utf8").trim()}\n${close}`;
    });
    if (after !== before) { writeFileSync(path, after); changed++; console.log("updated " + page); }
}
console.log(changed ? `${changed} page(s) updated` : "nothing to update");
