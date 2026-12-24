// Turns a USiM / PacSim track file into an inline SVG for the site.
//
//   node tools/track-svg.mjs path/to/FSUK23.yaml [--rotate=auto|<degrees>] [--id=track] > out.svg
//
// No dependencies. The track YAML is simple enough to read line by line:
// a `left:` and a `right:` list of `- position: [x, y, z]` / `class: <name>` pairs.
// Blue cones mark the left edge, yellow the right. The drawn line is the midpoint
// between each left cone and its nearest right cone, smoothed into a closed curve.

import { readFileSync } from "node:fs";
import { basename } from "node:path";

const args = process.argv.slice(2);
const file = args.find((a) => !a.startsWith("--"));
const opt = Object.fromEntries(
    args.filter((a) => a.startsWith("--")).map((a) => a.slice(2).split("="))
);
if (!file) {
    console.error("usage: node tools/track-svg.mjs <track.yaml> [--rotate=auto|deg] [--id=name] [--class=extra]");
    process.exit(1);
}

// ---- read cones -------------------------------------------------------------

function readTrack(text) {
    const cones = { left: [], right: [] };
    let side = null;
    let pending = null;
    for (const raw of text.split(/\r?\n/)) {
        const line = raw.replace(/#.*/, "");
        const head = line.match(/^ {2}(\w+):/);
        if (head) { side = head[1] in cones ? head[1] : null; continue; }
        if (!side) continue;
        const pos = line.match(/position:\s*\[([^\]]+)\]/);
        if (pos) { pending = pos[1].split(",").map(Number); continue; }
        const cls = line.match(/class:\s*([\w-]+)/);
        if (cls && pending) {
            cones[side].push({ x: pending[0], y: pending[1], cls: cls[1] });
            pending = null;
        }
    }
    return cones;
}

const cones = readTrack(readFileSync(file, "utf8"));
const all = [...cones.left, ...cones.right];
if (all.length < 6) { console.error("not enough cones in " + file); process.exit(1); }

// ---- racing line: midpoint of each left cone and its nearest right cone ------

const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
// Treat each side as a closed polyline. Walk the left edge in ~1 m steps and take the
// midpoint to the nearest point on the right edge (not the nearest cone, which drifts
// where the two sides are spaced differently).
function walk(poly, step) {
    const out = [];
    for (let i = 0; i < poly.length; i++) {
        const a = poly[i], b = poly[(i + 1) % poly.length];
        const n = Math.max(1, Math.round(dist(a, b) / step));
        for (let k = 0; k < n; k++) out.push({ x: a.x + ((b.x - a.x) * k) / n, y: a.y + ((b.y - a.y) * k) / n });
    }
    return out;
}
function nearestOnPoly(p, poly) {
    let best = null, bestD = Infinity;
    for (let i = 0; i < poly.length; i++) {
        const a = poly[i], b = poly[(i + 1) % poly.length];
        const dx = b.x - a.x, dy = b.y - a.y, len2 = dx * dx + dy * dy || 1;
        const t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / len2));
        const q = { x: a.x + dx * t, y: a.y + dy * t }, d = dist(p, q);
        if (d < bestD) { bestD = d; best = q; }
    }
    return best;
}
let mid = walk(cones.left, 1).map((l) => {
    const r = nearestOnPoly(l, cones.right);
    return { x: (l.x + r.x) / 2, y: (l.y + r.y) / 2 };
});
// thin to ~2.5 m spacing so the smoothed curve stays calm
const thin = [mid[0]];
for (const p of mid) if (dist(p, thin[thin.length - 1]) >= 2.5) thin.push(p);
mid = thin;

// ---- orientation: rotate for the widest landscape box ------------------------

function bounds(pts) {
    const xs = pts.map((p) => p.x), ys = pts.map((p) => p.y);
    return { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) };
}
const rot = (p, a) => ({ ...p, x: p.x * Math.cos(a) - p.y * Math.sin(a), y: p.x * Math.sin(a) + p.y * Math.cos(a) });

let deg = Number(opt.rotate);
if (!opt.rotate || opt.rotate === "auto") {
    let bestScore = -Infinity;
    for (let d = 0; d < 180; d += 1) {
        const b = bounds(all.map((p) => rot(p, (d * Math.PI) / 180)));
        const w = b.x1 - b.x0, h = b.y1 - b.y0;
        // prefer ~2.2:1 and a small box (the track filling its frame)
        const score = -Math.abs(Math.log(w / h / 2.2)) - (w * h) / 1e6;
        if (score > bestScore) { bestScore = score; deg = d; }
    }
}
const a = (deg * Math.PI) / 180;
// SVG y points down; flip so the track reads as it does on a map
const place = (p) => { const q = rot(p, a); return { ...q, y: -q.y }; };
const L = cones.left.map(place), R = cones.right.map(place), M = mid.map(place);

const pad = 4; // metres of margin
const b = bounds([...L, ...R]);
const vb = [b.x0 - pad, b.y0 - pad, b.x1 - b.x0 + pad * 2, b.y1 - b.y0 + pad * 2].map((n) => +n.toFixed(1));

// ---- smooth closed curve (Catmull-Rom to cubic Bezier) -----------------------

function closedPath(p) {
    const n = p.length, f = (v) => v.toFixed(2);
    let d = `M${f(p[0].x)} ${f(p[0].y)}`;
    for (let i = 0; i < n; i++) {
        const p0 = p[(i - 1 + n) % n], p1 = p[i], p2 = p[(i + 1) % n], p3 = p[(i + 2) % n];
        const c1 = { x: p1.x + (p2.x - p0.x) / 6, y: p1.y + (p2.y - p0.y) / 6 };
        const c2 = { x: p2.x - (p3.x - p1.x) / 6, y: p2.y - (p3.y - p1.y) / 6 };
        d += `C${f(c1.x)} ${f(c1.y)} ${f(c2.x)} ${f(c2.y)} ${f(p2.x)} ${f(p2.y)}`;
    }
    return d + "Z";
}
let length = 0;
for (let i = 0; i < M.length; i++) length += dist(M[i], M[(i + 1) % M.length]);

// ---- write ------------------------------------------------------------------

const name = basename(file, ".yaml");
const id = opt.id || "track";
const circle = (p, cls) => `<circle class="${cls}" cx="${p.x.toFixed(2)}" cy="${p.y.toFixed(2)}" r="0.42"/>`;
const coneClass = (p, fallback) => (p.cls === "blue" ? "cone-b" : p.cls === "yellow" ? "cone-y" : fallback);
const start = M[0];

const svg = `<svg class="track${opt.class ? " " + opt.class : ""}" viewBox="${vb.join(" ")}" role="img" aria-labelledby="${id}-title" data-source="${name}" data-cones="${all.length}" data-length="${Math.round(length)}">
<title id="${id}-title">Map of the ${name} Formula Student driverless track: ${L.length} blue cones on the left edge, ${R.length} yellow on the right, with the centre line drawn between them.</title>
<path class="line" pathLength="1" d="${closedPath(M)}"/>
<g>${L.map((p) => circle(p, coneClass(p, "cone-b"))).join("")}</g>
<g>${R.map((p) => circle(p, coneClass(p, "cone-y"))).join("")}</g>
<circle class="start" cx="${start.x.toFixed(2)}" cy="${start.y.toFixed(2)}" r="0.8"/>
</svg>`;

process.stdout.write(svg + "\n");
console.error(`${name}: ${all.length} cones, centre line ~${Math.round(length)} m, rotated ${deg} deg, viewBox ${vb.join(" ")}`);
