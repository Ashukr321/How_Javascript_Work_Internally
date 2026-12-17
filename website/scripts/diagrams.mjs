// Turns diagrams/*.json into public/diagrams/<name>-{light,dark}.svg with Archify (Node 22.18+):
//   git clone https://github.com/tt-a1i/archify <folder outside this repo>
//   node scripts/diagrams.mjs <that folder>
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { JSDOM } from "jsdom";
import { getContent } from "../src/lib/content.ts";

const archify = process.argv[2];
if (!archify) throw new Error("Usage: node scripts/diagrams.mjs <path to an Archify clone>");

const SRC = "diagrams";
const OUT = "public/diagrams";
const THEMES = ["light", "dark"];
const SVG_NS = "http://www.w3.org/2000/svg";
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "archify-"));
const { window } = new JSDOM();

/** Archify's SVG for one source file, as { light: Document, dark: Document }. */
function exportSvg(name, type) {
  execFileSync(
    process.execPath,
    [path.join(archify, "archify/bin/archify.mjs"), "export-svg", type, path.join(SRC, `${name}.json`), path.join(tmp, name)],
    { stdio: ["ignore", "ignore", "inherit"], env: { ...process.env, ARCHIFY_UPDATE_CHECK_DISABLED: "1" } },
  );
  return Object.fromEntries(
    THEMES.map((theme) => {
      const svg = fs.readFileSync(path.join(tmp, `${name}-${theme}.svg`), "utf8");
      return [theme, new window.DOMParser().parseFromString(svg, "image/svg+xml")];
    }),
  );
}

/** Archify ships its whole viewer in every SVG. Keep the drawing: no fonts, viewer controls or unused rules. */
function slim(doc) {
  const svg = doc.documentElement;
  svg.querySelectorAll("metadata, [data-node-id] > title").forEach((el) => el.remove());
  svg.querySelectorAll("[data-node-id]").forEach((node) => {
    for (const attr of ["tabindex", "role", "aria-label", "aria-pressed"]) node.removeAttribute(attr);
  });
  svg.querySelectorAll("marker").forEach((marker) => {
    if (!svg.querySelector(`[marker-end="url(#${marker.id})"]`)) marker.remove();
  });

  const style = svg.querySelector("style");
  const rules = style.textContent
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/@font-face\s*\{[^}]*\}/g, "")
    .match(/[^{}]+\{[^{}]*\}/g)
    .map((rule) => rule.trim())
    .filter((rule) => doc.querySelector(rule.slice(0, rule.indexOf("{"))));
  // Archify's small text is sized for its zoomable viewer; a static image needs it larger.
  rules.push("text[data-node-label] { font-size: 13px; }", "text.t-muted { font-size: 11px; }");
  style.textContent = `\n${[...new Set(rules)].join("\n")}\n`;

  // The docs column is about 925px in a 1280px window; anything wider would scroll on desktop too.
  const [, , width, height] = svg.getAttribute("viewBox").split(" ").map(Number);
  const shown = Math.min(width, 920);
  svg.setAttribute("width", shown);
  svg.setAttribute("height", Math.round((height * shown) / width));
}

/** Archify has no circular layout, so cycles are drawn here inside an Archify SVG to share its styles. */
function drawCircle(doc, { title, steps }) {
  const [W, H, CX, CY, R, NODE_W, NODE_H] = [580, 400, 290, 225, 165, 210, 68];
  const svg = doc.documentElement;
  const add = (tag, attrs, text) => {
    const el = doc.createElementNS(SVG_NS, tag);
    for (const [key, value] of Object.entries(attrs)) el.setAttribute(key, value);
    if (text) el.textContent = text;
    svg.append(el);
    return el;
  };
  const point = (angle) => [CX + R * Math.cos(angle), CY + R * Math.sin(angle)];
  const centers = steps.map((_, i) => -Math.PI / 2 + (i * 2 * Math.PI) / steps.length);
  /** Walk along the circle from a step's center until the point is clear of its box. */
  const leaveBox = (center, direction) => {
    const [bx, by] = point(center);
    for (let a = center; ; a += direction * 0.005) {
      const [x, y] = point(a);
      if (Math.abs(x - bx) > NODE_W / 2 + 3 || Math.abs(y - by) > NODE_H / 2 + 3) return [x, y];
    }
  };

  svg.querySelectorAll("[data-node-id], [data-edge-from], [data-graph-role]").forEach((el) => el.remove());
  svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
  const background = svg.querySelector(".archify-bake-background");
  background.setAttribute("width", W);
  background.setAttribute("height", H);
  svg.querySelector("title").textContent = title;
  svg.querySelector("desc").textContent = `A repeating cycle: ${steps.map((s) => s.label).join(", then ")}, then back to the start.`;

  steps.forEach((step, i) => {
    const next = (i + 1) % steps.length;
    const [x1, y1] = leaveBox(centers[i], 1);
    const [x2, y2] = leaveBox(centers[next], -1);
    add("path", {
      "data-edge-from": step.id,
      "data-edge-to": steps[next].id,
      d: `M ${x1.toFixed(1)} ${y1.toFixed(1)} A ${R} ${R} 0 0 1 ${x2.toFixed(1)} ${y2.toFixed(1)}`,
      class: "a-emphasis",
      "stroke-width": 1.8,
      "marker-end": "url(#arrowhead-emphasis)",
    });
  });
  steps.forEach((step, i) => {
    const [x, y] = point(centers[i]);
    const node = add("g", { "data-node-id": step.id });
    const text = { x, "text-anchor": "middle" };
    node.append(
      add("rect", { x: x - NODE_W / 2, y: y - NODE_H / 2, width: NODE_W, height: NODE_H, rx: 8, class: "c-frontend", "stroke-width": 1.5 }),
      add("text", { ...text, y: y - 3, "data-node-label": "", class: "t-primary", "font-weight": 600 }, `${i + 1}. ${step.label}`),
      add("text", { ...text, y: y + 17, class: "t-muted" }, step.sublabel),
    );
  });
  add("text", { x: CX, y: CY, "text-anchor": "middle", class: "t-primary", "font-size": 18, "font-weight": 700 }, title);
  add("text", { x: CX, y: CY + 22, "text-anchor": "middle", class: "t-muted" }, "repeats");
}

/** Each section box opens the section's first page, like the category link in the breadcrumb. */
function linkSections(doc) {
  doc.querySelectorAll(".semantic-sigil").forEach((icon) => icon.remove()); // cloud, database...: wrong meaning here
  for (const { slug, title, docs } of getContent().categories) {
    const node = doc.querySelector(`[data-node-id="${slug}"]`);
    if (!node) throw new Error(`mind-map.json has no box for the section "${slug}"`);
    const link = doc.createElementNS(SVG_NS, "a");
    link.setAttribute("href", `/${docs[0].slug}`);
    link.setAttribute("target", "_top"); // the map is embedded with <object>
    link.setAttribute("aria-label", title);
    node.replaceWith(link);
    link.append(node);
  }
}

fs.mkdirSync(OUT, { recursive: true });
for (const file of fs.readdirSync(SRC)) {
  const name = path.basename(file, ".json");
  const source = JSON.parse(fs.readFileSync(path.join(SRC, file), "utf8"));
  const isCircle = source.diagram_type === "circle";
  const docs = isCircle ? exportSvg("jit", "lifecycle") : exportSvg(name, source.diagram_type);
  for (const theme of THEMES) {
    const doc = docs[theme];
    if (isCircle) drawCircle(doc, source);
    if (name === "mind-map") linkSections(doc);
    slim(doc);
    const svg = new window.XMLSerializer().serializeToString(doc).replace(/^\s*\n/gm, "");
    fs.writeFileSync(path.join(OUT, `${name}-${theme}.svg`), `${svg}\n`);
  }
}
for (const file of ["LICENSE", "NOTICE"]) fs.copyFileSync(path.join(archify, file), path.join(OUT, file));
fs.rmSync(tmp, { recursive: true });
console.log("diagrams written");
