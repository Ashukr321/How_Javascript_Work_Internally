import fs from "node:fs";
import path from "node:path";

/** Notes live in the repo root, one level above `website/`. Read at build time only. */
export const CONTENT_ROOT = process.env.CONTENT_DIR
  ? path.resolve(/*turbopackIgnore: true*/ process.env.CONTENT_DIR)
  : path.join(/*turbopackIgnore: true*/ process.cwd(), "..");

/** Images that live in the repo but don't belong on any page. Ask before adding. */
export const IGNORED_IMAGES: string[] = [];

const SKIP_DIRS = new Set(["website", "node_modules", ".git", ".claude", ".next"]);
const IMAGE_RE = /\.(svg|png|jpe?g|webp|gif)$/i;
const ASSET_RE = /\.(svg|png|jpe?g|webp|gif|html)$/i;
const INDEX_RE = /^(readme|concept)\.md$/i;

const ACRONYMS: Record<string, string> = {
  js: "JS", api: "API", apis: "APIs", jit: "JIT", gc: "GC", dom: "DOM", html: "HTML",
  css: "CSS", xss: "XSS", csrf: "CSRF", cors: "CORS", http: "HTTP", https: "HTTPS",
  json: "JSON", url: "URL", tdz: "TDZ", gec: "GEC", ast: "AST", v8: "V8", ui: "UI",
  javascript: "JavaScript", typescript: "TypeScript",
};
const SMALL = new Set(["a", "an", "and", "as", "at", "by", "for", "in", "of", "on", "or", "the", "to", "vs"]);

export type Doc = {
  slug: string;
  title: string;
  description: string;
  category: string;
  categorySlug: string;
  group?: string;
  /** Repo-relative folder the doc lives in; relative links resolve from here. */
  dir: string;
  /** Repo-relative .md path; undefined for image-only folder pages. */
  file?: string;
  isIndex: boolean;
  body: string;
  /** Auto-placed images (repo paths) not already linked in the body. */
  images: string[];
  /** HTML visualizations (repo paths) to embed. */
  visualizations: string[];
  /** README sub-items under this topic, shown nested in the sidebar. */
  children?: string[];
  /** Site-written explainer from website/explainers/<slug>.md, shown after the notes. */
  explainer?: string;
};

/** Explainers live with the site, so the notes themselves are never edited. */
export const EXPLAINER_DIR = path.join(/*turbopackIgnore: true*/ process.cwd(), "explainers");

function attachExplainers(docs: Doc[]) {
  for (const doc of docs) {
    const file = path.join(/*turbopackIgnore: true*/ EXPLAINER_DIR, `${doc.slug}.md`);
    if (!fs.existsSync(/*turbopackIgnore: true*/ file)) continue;
    doc.explainer = fs.readFileSync(/*turbopackIgnore: true*/ file, "utf8").trim();
    // The explainer opens with a purpose-written summary; it beats a rough note's first line.
    doc.description = describe(doc.explainer) || doc.description;
  }
}

export type Category = { slug: string; title: string; docs: Doc[] };

export function titleCase(text: string): string {
  return text
    .split(/\s+/)
    .filter(Boolean)
    .map((word, i) => {
      const lower = word.toLowerCase();
      if (ACRONYMS[lower]) return ACRONYMS[lower];
      if (/[A-Z]/.test(word.slice(1))) return word; // already cased, e.g. "JavaScript"
      if (i > 0 && SMALL.has(lower)) return lower;
      return lower.replace(/[a-z]/, (c) => c.toUpperCase()); // also "(just" → "(Just"
    })
    .join(" ");
}

const stripPrefix = (name: string) =>
  name.replace(/\.[^.]+$/, "").replace(/^_?\d+[_\-. ]*/, "");

export const nameToTitle = (name: string) =>
  titleCase(stripPrefix(name).replace(/[_-]+/g, " "));

export const slugify = (name: string) =>
  stripPrefix(name)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

export const assetUrl = (repoPath: string) =>
  "/content/" + repoPath.split("/").map(encodeURIComponent).join("/");

const byName = (a: string, b: string) =>
  a.localeCompare(b, undefined, { numeric: true, sensitivity: "base" });

const words = (name: string) =>
  stripPrefix(path.posix.basename(name)).toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);

function stripCode(md: string) {
  return md.replace(/^(```|~~~)[\s\S]*?^\1/gm, "");
}

/** Every href/src in a markdown body (links, images, raw <img>/<a>), code blocks excluded. */
export function findRefs(md: string): string[] {
  const text = stripCode(md);
  const refs: string[] = [];
  for (const m of text.matchAll(/!?\[[^\]]*\]\(\s*<?([^)\s>]+)>?(?:\s+["'][^"']*["'])?\s*\)/g)) refs.push(m[1]);
  for (const m of text.matchAll(/<(?:img|a)\b[^>]*?\s(?:src|href)=["']([^"']+)["']/gi)) refs.push(m[1]);
  return refs;
}

/** Resolve a relative link to a repo path, or null for external/anchor/escaping links. */
export function resolveRepoPath(fromDir: string, href: string): string | null {
  if (/^([a-z][a-z0-9+.-]*:|\/\/|#)/i.test(href)) return null;
  let clean = href.replace(/[?#].*$/, "");
  try {
    clean = decodeURIComponent(clean);
  } catch {
    /* keep as written */
  }
  const joined = clean.startsWith("/") ? clean.slice(1) : path.posix.join(fromDir, clean);
  const normal = path.posix.normalize(joined).replace(/\/$/, "");
  if (normal === ".") return "";
  if (normal.startsWith("..")) return null;
  return normal;
}

function describe(body: string): string {
  const lines = body.split(/\r?\n/);
  let inFence = false;
  const plain: string[] = [];
  let firstLine = "";
  for (const raw of lines) {
    const line = raw.trim();
    if (/^(```|~~~)/.test(line)) {
      inFence = !inFence;
      continue;
    }
    if (inFence) continue;
    if (!line) {
      if (plain.length) break;
      continue;
    }
    // Indented lines continue a list item, so they aren't a paragraph of their own.
    const structural = /^\s/.test(raw) || /^(#|[-*+] |\d+[.)] |<|\||>|!\[)/.test(line);
    if (!structural) plain.push(line);
    else if (plain.length) break;
    if (!firstLine && !/^(#|<|\|)/.test(line) && !line.endsWith(":"))
      firstLine = line.replace(/^([-*+]|\d+[.)])\s+/, "");
  }
  const text = (plain.join(" ") || firstLine)
    .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/[*_`~]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  if (text.length <= 160) return text;
  return text.slice(0, 157).replace(/\s+\S*$/, "") + "…";
}

type Raw = { abs: string; rel: string };

function listDir(abs: string) {
  const entries = fs.readdirSync(/*turbopackIgnore: true*/ abs, { withFileTypes: true });
  const dirs = entries
    .filter((e) => e.isDirectory() && !SKIP_DIRS.has(e.name) && !e.name.startsWith("."))
    .map((e) => e.name)
    .sort(byName);
  const files = entries.filter((e) => e.isFile()).map((e) => e.name).sort(byName);
  return { dirs, files };
}

function collectAssets(root: string, rel = ""): string[] {
  const { dirs, files } = listDir(path.join(/*turbopackIgnore: true*/ root, rel));
  const own = files.filter((f) => ASSET_RE.test(f)).map((f) => (rel ? `${rel}/${f}` : f));
  return own.concat(...dirs.map((d) => collectAssets(root, rel ? `${rel}/${d}` : d)));
}

function readDoc(
  file: Raw | null,
  opts: { slug: string; dir: string; folderTitle: string; category: Category; group?: string; isIndex: boolean },
): Doc {
  const raw = file ? stripConflicts(fs.readFileSync(/*turbopackIgnore: true*/ file.abs, "utf8").replace(/^﻿/, "")) : "";
  let body = raw.replace(/^\s*<div[^>]*>\s*<h1[^>]*>[\s\S]*?<\/h1>\s*<\/div>\s*/i, "");
  let title = file && !opts.isIndex ? nameToTitle(path.basename(file.rel)) : opts.folderTitle;

  const h1s = stripCode(body).match(/^#\s+.+$/gm) ?? [];
  const first = body.match(/^\s*#\s+(.+?)\s*$/m);
  const leadsWithH1 = first && body.trimStart().startsWith(first[0].trim());
  if (h1s.length === 1 && leadsWithH1) {
    const h1 = first[1].replace(/[\s:]+$/, "");
    // Index pages take the folder name but still drop their own H1 so it isn't shown twice.
    if (opts.isIndex || h1.length <= 60) body = body.replace(first[0], "");
    if (!opts.isIndex && h1.length <= 60) title = titleCase(h1);
  }

  return {
    slug: opts.slug,
    title,
    description: describe(body),
    category: opts.category.title,
    categorySlug: opts.category.slug,
    group: opts.group,
    dir: opts.dir,
    file: file?.rel,
    isIndex: opts.isIndex,
    body: body.trim(),
    images: [],
    visualizations: [],
  };
}

function collectDocs(root: string, rel: string, category: Category, slugParts: string[], group?: string) {
  const { dirs, files } = listDir(path.join(/*turbopackIgnore: true*/ root, rel));
  const md = files.filter((f) => f.toLowerCase().endsWith(".md"));
  const index = md.find((f) => INDEX_RE.test(f) && /^readme/i.test(f)) ?? md.find((f) => INDEX_RE.test(f));
  const folderTitle = nameToTitle(path.posix.basename(rel));
  const base = { dir: rel, folderTitle, category, group };
  const raw = (f: string): Raw => ({ abs: path.join(/*turbopackIgnore: true*/ root, rel, f), rel: `${rel}/${f}` });

  if (index) category.docs.push(readDoc(raw(index), { ...base, slug: slugParts.join("/"), isIndex: true }));
  for (const f of md.filter((f) => f !== index)) {
    category.docs.push(readDoc(raw(f), { ...base, slug: [...slugParts, slugify(f)].join("/"), isIndex: false }));
  }
  if (!md.length && files.some((f) => IMAGE_RE.test(f))) {
    // Image-only folder: give it a page so its diagrams still show.
    category.docs.push(readDoc(null, { ...base, slug: slugParts.join("/"), isIndex: true }));
  }
  for (const d of dirs) {
    const title = nameToTitle(d);
    collectDocs(root, `${rel}/${d}`, category, [...slugParts, slugify(d)], group ? `${group} / ${title}` : title);
  }
}

export type Content = { categories: Category[]; docs: Doc[]; assets: string[] };

/** Unresolved git merge conflicts: keep our side so the site never shows the markers. */
export const stripConflicts = (text: string) =>
  text.replace(/^<{7}[^\n]*\n([\s\S]*?)^={7}[^\n]*\n[\s\S]*?^>{7}[^\n]*(\n|$)/gm, "$1");

const ITEM_RE = /^(\s*)(?:\d+[.)]|[-*+])\s+(.*)$/;

type TocItem = { head: string; rest: string[] };

/** Split list lines into items at their shallowest indent; deeper lines stay with their item. */
function splitItems(lines: string[]): TocItem[] {
  let fence = false;
  const marks = lines.map((l) => {
    const isFence = /^\s*(```|~~~)/.test(l);
    if (isFence) fence = !fence;
    return fence || isFence ? null : l.match(ITEM_RE);
  });
  const indents = marks.filter((m) => m).map((m) => m![1].length);
  if (!indents.length) return [];
  const min = Math.min(...indents);
  const items: TocItem[] = [];
  lines.forEach((line, i) => {
    const m = marks[i];
    if (m && m[1].length === min) items.push({ head: m[2], rest: [] });
    else items.at(-1)?.rest.push(line);
  });
  return items;
}

/** The README's "Table of Contents" numbered list. */
function parseToc(readme: string): TocItem[] {
  const lines = stripConflicts(readme).split(/\r?\n/);
  const start = lines.findIndex((l) => /^#{1,6}\s*table of contents/i.test(l));
  if (start < 0) return [];
  const end = lines.findIndex((l, i) => i > start && /^#{1,6}\s/.test(l));
  return splitItems(lines.slice(start + 1, end < 0 ? undefined : end));
}

const firstLink = (text: string) => text.match(/\[[^\]]*\]\(([^)\s]+)\)/)?.[1];
const cleanTitle = (text: string) =>
  titleCase(
    text
      .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
      .replace(/[*_`]/g, "")
      .replace(/\(\s+/g, "(")
      .replace(/\s+\)/g, ")")
      .replace(/[\s:;.,]+$/, ""),
  );

function dedent(lines: string[]) {
  const indents = lines.filter((l) => l.trim()).map((l) => l.match(/^\s*/)![0].length);
  const indent = indents.length ? Math.min(...indents) : 0;
  return lines
    .map((l) => l.slice(Math.min(indent, l.match(/^\s*/)![0].length)))
    .join("\n")
    .replace(/\]\(\.\//g, "](/") // README links are relative to the repo root
    .trim();
}

/** `## Heading` sections of a note, plus whatever comes before the first one. */
function sections(body: string) {
  const parts = body.split(/^(?=##\s)/m);
  const preamble = /^##\s/.test(parts[0] ?? "") ? "" : (parts.shift() ?? "").trim();
  return {
    preamble,
    list: parts.map((p) => ({
      heading: p.match(/^##\s+(.+)/)![1].trim(),
      body: p.replace(/^##.*\n?/, "").trim(),
      used: false,
    })),
  };
}

function buildFromToc(root: string, toc: TocItem[], notes: Doc[]) {
  const categories: Category[] = [];
  const used = new Set<Doc>();
  const claimed = new Set<string>();
  const taken = new Set<string>();
  const uniqueSlug = (slug: string) => {
    let s = slug;
    for (let n = 2; taken.has(s); n++) s = `${slug}-${n}`;
    taken.add(s);
    return s;
  };
  const abs = (rel: string) => path.join(/*turbopackIgnore: true*/ root, rel);
  const isDir = (rel: string) => {
    try {
      return fs.statSync(/*turbopackIgnore: true*/ abs(rel)).isDirectory();
    } catch {
      return false;
    }
  };
  /** The folder's .js files, shown as code since they are notes too. */
  const codeNotes = (rel: string) =>
    listDir(abs(rel))
      .files.filter((f) => /\.(m?js|ts)$/.test(f))
      .map((f) => {
        const code = fs.readFileSync(/*turbopackIgnore: true*/ path.join(/*turbopackIgnore: true*/ root, rel, f), "utf8").trim();
        return code ? `**${f}**\n\n\`\`\`js\n${code}\n\`\`\`` : "";
      })
      .filter(Boolean)
      .join("\n\n");
  const hasAssets = (rel: string) => listDir(abs(rel)).files.some((f) => ASSET_RE.test(f));
  /** Bind a folder the README links to (first link wins) so its images and code land on that page. */
  const claim = (target: string | null | undefined) => {
    if (target == null || claimed.has(target) || !isDir(target)) return undefined;
    claimed.add(target);
    return target;
  };

  for (const item of toc) {
    const title = cleanTitle(item.head);
    const cat: Category = { slug: slugify(title) || "section", title, docs: [] };
    const add = (docTitle: string, fields: Partial<Doc>, extra = "") => {
      const body = [fields.body ?? "", extra].filter(Boolean).join("\n\n");
      cat.docs.push({
        slug: uniqueSlug(`${cat.slug}/${slugify(docTitle) || "topic"}`),
        title: docTitle,
        file: fields.file,
        dir: fields.dir ?? "",
        isIndex: fields.isIndex ?? false,
        category: cat.title,
        categorySlug: cat.slug,
        body,
        description: describe(body),
        images: [],
        visualizations: [],
        children: fields.children,
      });
    };
    const catHref = firstLink(item.head);
    const catTarget = catHref ? resolveRepoPath("", catHref) : null;
    const catNote = notes.find((n) => n.file && n.file === catTarget);
    const topics = splitItems(item.rest);

    if (!catNote && catTarget && isDir(catTarget) && !claimed.has(catTarget)) {
      const code = codeNotes(catTarget);
      // A folder with nothing in it yet stays free for a topic to claim later.
      if (code || hasAssets(catTarget)) add("Code Notes", { dir: claim(catTarget), isIndex: true, body: code });
    }

    const secs = catNote ? sections(catNote.body) : { preamble: "", list: [] };
    if (catNote) used.add(catNote);
    if (catNote && !topics.length) add(cat.title, catNote);

    for (const topic of topics) {
      const topicTitle = cleanTitle(topic.head);
      const href = firstLink(topic.head);
      const target = href ? resolveRepoPath("", href) : null;
      const readmeBody = dedent(topic.rest);
      // Sub-items keep the README's own wording (e.g. `call()`, "microTask queue").
      const children = splitItems(topic.rest).map((c) =>
        c.head.replace(/\[([^\]]*)\]\([^)]*\)/g, "$1").replace(/[*_`]/g, "").replace(/[\s:;.,]+$/, ""),
      );
      const note = notes.find(
        (n) =>
          !used.has(n) &&
          (n.file
            ? n.file === target || slugify(path.posix.basename(n.file)) === slugify(topicTitle)
            : n.dir === target), // image-only folder page
      );
      const section = secs.list.find((s) => !s.used && slugify(s.heading) === slugify(topicTitle));
      if (note) {
        used.add(note);
        if (!note.file) claimed.add(note.dir);
        add(topicTitle, { ...note, isIndex: !note.file || note.isIndex, children }, readmeBody);
      } else if (section && catNote) {
        section.used = true;
        // No sidebar sub-items here: they're the note's own questions, already on the page.
        add(topicTitle, { body: section.body, file: catNote.file, dir: catNote.dir });
      } else {
        const dir = claim(target);
        add(
          topicTitle,
          { body: readmeBody, dir, isIndex: dir !== undefined, children },
          dir !== undefined ? codeNotes(dir) : "",
        );
      }
    }
    // Note sections the README doesn't list still get a page.
    if (catNote) {
      for (const s of secs.list.filter((s) => !s.used))
        add(titleCase(s.heading), { body: s.body, file: catNote.file, dir: catNote.dir });
      const first = cat.docs.find((d) => d.file === catNote.file);
      if (secs.preamble && first && topics.length) first.body = `${secs.preamble}\n\n${first.body}`;
    }

    if (!cat.docs.length) add(cat.title, { body: dedent(item.rest) });
    categories.push(cat);
  }
  // An image-only folder page is redundant once the README bound that folder to a topic.
  for (const n of notes) if (!n.file && claimed.has(n.dir)) used.add(n);
  return { categories, used, taken };
}

export function buildContent(root: string = CONTENT_ROOT): Content {
  const folderCats: Category[] = [];
  for (const dir of listDir(root).dirs) {
    const category: Category = { slug: slugify(dir), title: nameToTitle(dir), docs: [] };
    collectDocs(root, dir, category, [category.slug]);
    if (category.docs.length) folderCats.push(category);
  }

  const readme = listDir(root).files.find((f) => /^readme\.md$/i.test(f));
  const toc = readme
    ? parseToc(fs.readFileSync(/*turbopackIgnore: true*/ path.join(/*turbopackIgnore: true*/ root, readme), "utf8"))
    : [];

  let categories = folderCats;
  if (toc.length) {
    // The README's table of contents decides categories, topics and their order.
    const built = buildFromToc(root, toc, folderCats.flatMap((c) => c.docs));
    categories = built.categories;
    // Notes the README doesn't mention keep their folder layout, after the README sections.
    const topicWords = built.categories.flatMap((c) => c.docs.map((d) => new Set(words(slugify(d.title)))));
    const shownByName = (dir: string) =>
      listDir(path.join(/*turbopackIgnore: true*/ root, dir))
        .files.filter((f) => IMAGE_RE.test(f))
        .every((f) => topicWords.some((t) => words(f).every((w) => t.has(w))));
    for (const fc of folderCats) {
      // An image-only folder page is redundant when a README topic already shows its images by name.
      const left = fc.docs.filter((d) => !built.used.has(d) && (d.file || !shownByName(d.dir)));
      if (!left.length) continue;
      let target = categories.find((c) => c.slug === fc.slug);
      if (!target) categories.push((target = { ...fc, docs: [] }));
      for (const d of left) {
        let slug = d.slug;
        for (let n = 2; built.taken.has(slug); n++) slug = `${d.slug}-${n}`;
        built.taken.add(slug);
        target.docs.push({ ...d, slug, category: target.title, categorySlug: target.slug });
      }
    }
  }

  if (readme && categories[0]) {
    const overview = readDoc(
      { abs: path.join(/*turbopackIgnore: true*/ root, readme), rel: readme },
      { slug: "overview", dir: "", folderTitle: "Overview", category: categories[0], isIndex: true },
    );
    categories[0].docs.unshift(overview);
  }

  const docs = categories.flatMap((c) => c.docs);
  attachExplainers(docs);
  const assets = collectAssets(root);
  placeAssets(docs, assets);
  return { categories, docs, assets };
}

function nearestDoc(docs: Doc[], dir: string): Doc | undefined {
  for (let d: string | null = dir; d !== null; d = d ? (d.includes("/") ? path.posix.dirname(d) : "") : null) {
    const here = docs.filter((doc) => doc.dir === d);
    const pick = here.find((doc) => doc.isIndex) ?? here[0];
    if (pick) return pick;
  }
  return undefined;
}

function placeAssets(docs: Doc[], assets: string[]) {
  const linksByDoc = new Map(
    docs.map((doc) => [
      doc,
      new Set(findRefs(doc.body).map((r) => resolveRepoPath(doc.dir, r)).filter((p): p is string => p !== null)),
    ]),
  );
  const linked = new Set([...linksByDoc.values()].flatMap((s) => [...s]));

  for (const asset of assets) {
    if (IGNORED_IMAGES.includes(asset)) continue;
    const dir = asset.includes("/") ? path.posix.dirname(asset) : "";

    if (asset.toLowerCase().endsWith(".html")) {
      nearestDoc(docs, dir)?.visualizations.push(asset);
      continue;
    }

    let placed = linked.has(asset);
    const imageWords = words(asset);
    for (const doc of docs) {
      if (!imageWords.length || linksByDoc.get(doc)!.has(asset)) continue;
      // README topics without a note file match on their title instead of a file name.
      const name = doc.file ?? (doc.slug === "overview" ? "" : slugify(doc.title));
      if (!name) continue;
      const fileWords = new Set(words(name));
      if (imageWords.every((w) => fileWords.has(w))) {
        doc.images.push(asset);
        placed = true;
      }
    }
    if (!placed) nearestDoc(docs, dir)?.images.push(asset);
  }
}

let cache: Content | undefined;
export function getContent(): Content {
  return (cache ??= buildContent());
}

export const getDoc = (slug: string) => getContent().docs.find((d) => d.slug === slug);

export type Resolved = { kind: "doc" | "asset" | "external"; url: string } | { kind: "missing" };

/** Turn a link inside a note into a site URL; links to notes that don't exist come back "missing". */
export function resolveHref(href: string, fromDir: string, content: Content = getContent()): Resolved {
  const target = resolveRepoPath(fromDir, href);
  if (target === null) return { kind: "external", url: href };
  const hash = href.includes("#") ? href.slice(href.indexOf("#")) : "";
  const doc = content.docs.find((d) => d.file === target || (d.isIndex && d.dir === target));
  if (doc) return { kind: "doc", url: `/${doc.slug}${hash}` };
  if (content.assets.includes(target)) return { kind: "asset", url: assetUrl(target) };
  return { kind: "missing" };
}

export function adjacent(slug: string) {
  const { docs } = getContent();
  const i = docs.findIndex((d) => d.slug === slug);
  return { prev: i > 0 ? docs[i - 1] : undefined, next: i >= 0 ? docs[i + 1] : undefined };
}

/** Small, serialisable tree for the client sidebar and search. */
export function getNav() {
  return getContent().categories.map((c) => ({
    slug: c.slug,
    title: c.title,
    docs: c.docs.map((d) => ({
      slug: d.slug,
      title: d.title,
      group: d.group,
      children: d.children ?? [],
      hasDiagram: d.images.length + d.visualizations.length > 0,
      draft: !d.body && !d.explainer && !d.images.length && !d.visualizations.length,
    })),
  }));
}
export type Nav = ReturnType<typeof getNav>;
