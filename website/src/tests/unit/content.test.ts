// @vitest-environment node
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import {
  buildContent,
  CONTENT_ROOT,
  findRefs,
  getContent,
  getDoc,
  IGNORED_IMAGES,
  resolveHref,
  resolveRepoPath,
  type Content,
} from "@/lib/content";
import { matchAllWords } from "@/components/SearchDialog";

const IMAGE_RE = /\.(svg|png|jpe?g|webp|gif)$/i;

/** Every image must be in some doc's body (as a link) or in its auto-placed images. */
function unplacedImages(content: Content) {
  const shown = new Set(
    content.docs.flatMap((d) => [...d.images, ...findRefs(d.body).map((r) => resolveRepoPath(d.dir, r))]),
  );
  return content.assets.filter((a) => IMAGE_RE.test(a) && !IGNORED_IMAGES.includes(a) && !shown.has(a));
}

describe("real notes", () => {
  const content = getContent();

  it("has unique, URL-safe slugs and a title for every doc", () => {
    const slugs = content.docs.map((d) => d.slug);
    expect(content.docs.length).toBeGreaterThan(0);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const d of content.docs) {
      expect(d.slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*(\/[a-z0-9]+(-[a-z0-9]+)*)*$/);
      expect(d.title.trim()).not.toBe("");
    }
  });

  it("maps the root README to an Overview page and returns undefined for missing docs", () => {
    expect(getDoc("overview")?.title).toBe("Overview");
    expect(getDoc("does/not/exist")).toBeUndefined();
  });

  it("follows the README table of contents and shows every .md note", () => {
    expect(content.categories[0].title).toBe("High Level Overview of JavaScript");
    expect(content.categories.at(-1)?.title).toBe("Interview Questions");
    const shown = new Set(content.docs.map((d) => d.file));
    const notes = fs
      .readdirSync(CONTENT_ROOT, { recursive: true, encoding: "utf8" })
      .map((f) => f.split(path.sep).join("/"))
      .filter((f) => f.endsWith(".md") && !/^(website|node_modules|\.)/.test(f));
    expect(notes.filter((n) => !shown.has(n))).toEqual([]);
  });

  it("never titles a doc 'Concept'", () => {
    expect(content.docs.filter((d) => d.title === "Concept")).toEqual([]);
  });

  it("shows every repo image on at least one page", () => {
    expect(unplacedImages(content)).toEqual([]);
  });

  it("never serves files from website/, .git or .claude", () => {
    expect(content.assets.filter((a) => /^(website|\.git|\.claude)\//.test(a) || a.includes("node_modules"))).toEqual([]);
  });

  it("renders links to notes that don't exist as missing (plain text), not 404 links", () => {
    expect(resolveHref("./no-such-note.md", "")).toEqual({ kind: "missing" });
    expect(resolveHref("https://example.com", "").kind).toBe("external");
  });
});

describe("fixture notes (image placement rules)", () => {
  let root: string;
  let content: Content;
  const write = (rel: string, body = "") => {
    fs.mkdirSync(path.dirname(path.join(root, rel)), { recursive: true });
    fs.writeFileSync(path.join(root, rel), body);
  };

  beforeAll(() => {
    root = fs.mkdtempSync(path.join(os.tmpdir(), "notes-"));
    write("README.md", "# Root\n\nIntro.");
    write("01_Intro/README.md", "# Intro\n\nWelcome.\n\n![flow](./flow%20chart.svg)");
    write("01_Intro/flow chart.svg", "<svg/>");
    write("01_Intro/validation-vs-sanitization-vs-escaping.md", "# Validation vs Sanitization\n\nText.");
    write("01_Intro/validation.svg", "<svg/>");
    write("01_Intro/orphan.png", "x");
    write("01_Intro/demo.html", "<p>viz</p>");
    write("01_Intro/sub_folder/concept.md", "# Something else\n\nBody.");
    write("01_Intro/sub_folder/empty.md", "");
    write("02_Diagrams/only/pic.svg", "<svg/>");
    write("website/package.json", "{}");
    write("website/leak.svg", "<svg/>");
    content = buildContent(root);
  });
  afterAll(() => fs.rmSync(root, { recursive: true, force: true }));

  const doc = (slug: string) => content.docs.find((d) => d.slug === slug)!;

  it("builds slugs from stripped folder names; README maps to its folder", () => {
    expect(content.categories.map((c) => c.slug)).toEqual(["intro", "diagrams"]);
    expect(doc("intro").title).toBe("Intro");
    expect(doc("overview").categorySlug).toBe("intro");
    expect(doc("intro/sub-folder").title).toBe("Sub Folder"); // concept.md takes folder name
    expect(doc("intro/sub-folder").group).toBe("Sub Folder");
    expect(doc("intro/sub-folder/empty").body).toBe("");
  });

  it("places linked, name-matched, orphan and image-only-folder images", () => {
    expect(doc("intro").images).not.toContain("01_Intro/flow chart.svg"); // already linked in body
    expect(resolveHref("./flow%20chart.svg", "01_Intro", content)).toEqual({ kind: "asset", url: "/content/01_Intro/flow%20chart.svg" });
    expect(doc("intro/validation-vs-sanitization-vs-escaping").images).toContain("01_Intro/validation.svg");
    expect(doc("intro").images).toContain("01_Intro/orphan.png");
    expect(doc("intro").visualizations).toContain("01_Intro/demo.html");
    expect(doc("diagrams/only").images).toEqual(["02_Diagrams/only/pic.svg"]);
    expect(unplacedImages(content)).toEqual([]);
  });

  it("does not expose website/ files", () => {
    expect(content.assets.some((a) => a.startsWith("website/"))).toBe(false);
  });
});

describe("README table of contents drives the sidebar", () => {
  let root: string;
  let content: Content;
  const write = (rel: string, body = "") => {
    fs.mkdirSync(path.dirname(path.join(root, rel)), { recursive: true });
    fs.writeFileSync(path.join(root, rel), body);
  };

  beforeAll(() => {
    root = fs.mkdtempSync(path.join(os.tmpdir(), "toc-"));
    write(
      "README.md",
      [
        "# Notes",
        "## Table of Contents",
        "1. [Basics](./engine/)",
        "    1. Garbage collected",
        "    2. [Scope Chain](./scope-chain/)",
        "        1. Global Scope",
        "<<<<<<< HEAD",
        "2. [Questions](./qa/questions.md)",
        "    1. General",
        "=======",
        "2. Something else",
        ">>>>>>> abc123",
        "## Resources",
      ].join("\n"),
    );
    write("engine/engine.js", "// the engine");
    write("engine/engine.svg", "<svg/>");
    write("notes/_02_Garbage collected.md", "Garbage text.");
    write("notes/_09_extra.md", "Not in the README.");
    write("scope-chain/scope chain.svg", "<svg/>");
    write("qa/questions.md", "# Questions\n\nIntro line.\n\n## General\n\nQ1\n\n## Advanced\n\nQ2");
    content = buildContent(root);
  });
  afterAll(() => fs.rmSync(root, { recursive: true, force: true }));

  const bySlug = (slug: string) => content.docs.find((d) => d.slug === slug)!;

  it("uses README order and drops the other side of a merge conflict", () => {
    expect(content.categories.map((c) => c.title)).toEqual(["Basics", "Questions", "Notes"]);
    expect(content.docs.some((d) => /<{7}|>{7}/.test(d.body))).toBe(false);
  });

  it("maps topics to notes, folders and note sections", () => {
    expect(bySlug("basics/garbage-collected").body).toBe("Garbage text.");
    expect(bySlug("basics/scope-chain").body).toContain("Global Scope");
    expect(bySlug("basics/scope-chain").images).toEqual(["scope-chain/scope chain.svg"]);
    expect(bySlug("basics/code-notes").body).toContain("the engine");
    expect(bySlug("basics/code-notes").images).toEqual(["engine/engine.svg"]);
    expect(bySlug("questions/general").body).toContain("Intro line.");
    expect(bySlug("questions/advanced").body).toBe("Q2");
  });

  it("still shows notes the README doesn't mention", () => {
    expect(content.docs.some((d) => d.file === "notes/_09_extra.md")).toBe(true);
  });
});

describe("search filter", () => {
  it("requires every typed word to appear", () => {
    expect(matchAllWords("web-security/overview", "cors", ["Web Security Overview"])).toBe(0);
    expect(matchAllWords("x/cors", "cors pre", ["CORS Preflight"])).toBe(1);
  });
});
