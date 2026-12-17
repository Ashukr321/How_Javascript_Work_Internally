// @vitest-environment node
import fs from "node:fs";
import { expect, it } from "vitest";
import { findRefs, getContent } from "@/lib/content";

const { categories, docs } = getContent();
const read = (name: string, theme: string) => fs.readFileSync(`public/diagrams/${name}-${theme}.svg`, "utf8");

it("has a light and a dark SVG for every diagram used in the docs", () => {
  const used = docs
    .flatMap((d) => [...findRefs(d.body), ...findRefs(d.explainer ?? "")])
    .flatMap((ref) => ref.match(/public\/diagrams\/([\w-]+)-light\.svg$/)?.[1] ?? []);
  const sources = fs.readdirSync("diagrams").map((f) => f.replace(".json", ""));
  expect([...new Set(used)].sort()).toEqual(sources.sort());
  for (const name of used) for (const theme of ["light", "dark"]) expect(read(name, theme)).toContain(`data-theme="${theme}"`);
});

it("links every section in the mind map", () => {
  const expected = categories.map((c) => `/${c.docs[0].slug}`).sort();
  for (const theme of ["light", "dark"]) {
    const links = [...read("mind-map", theme).matchAll(/<a href="([^"]+)"/g)].map((m) => m[1]);
    expect(links.sort()).toEqual(expected);
  }
});

it("closes every circle diagram: the last arrow reaches the first step", () => {
  for (const file of fs.readdirSync("diagrams")) {
    const source = JSON.parse(fs.readFileSync(`diagrams/${file}`, "utf8"));
    if (source.diagram_type !== "circle") continue;
    const ids: string[] = source.steps.map((s: { id: string }) => s.id);
    for (const theme of ["light", "dark"]) {
      const arrows = [...read(file.replace(".json", ""), theme).matchAll(/data-edge-from="([^"]+)" data-edge-to="([^"]+)"/g)];
      expect(arrows.map((m) => [m[1], m[2]])).toEqual(ids.map((id, i) => [id, ids[(i + 1) % ids.length]]));
    }
  }
});
