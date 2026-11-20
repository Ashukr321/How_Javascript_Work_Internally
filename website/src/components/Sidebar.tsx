"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { BookOpen, ChevronRight, ChevronsDownUp, ChevronsUpDown, Image as ImageIcon } from "lucide-react";
import type { Nav } from "@/lib/content";

type NavDoc = Nav[number]["docs"][number];

export default function Sidebar({ nav, onNavigate }: { nav: Nav; onNavigate?: () => void }) {
  const pathname = usePathname();
  const [toggled, setToggled] = useState<Record<string, boolean>>({});
  const activeRef = useRef<HTMLAnchorElement>(null);

  // Keep the current topic visible in a long sidebar.
  useEffect(() => {
    activeRef.current?.scrollIntoView({ block: "nearest" });
  }, [pathname]);

  const overview = nav.flatMap((c) => c.docs).find((d) => d.slug === "overview");
  const sections = nav.map((c) => ({ ...c, docs: c.docs.filter((d) => d.slug !== "overview") }));
  const isOpen = (slug: string, docs: NavDoc[]) => toggled[slug] ?? docs.some((d) => `/${d.slug}` === pathname);
  const allOpen = sections.every((c) => isOpen(c.slug, c.docs));
  const setAll = (open: boolean) => setToggled(Object.fromEntries(sections.map((c) => [c.slug, open])));

  const linkClass = (active: boolean, draft = false) =>
    `group flex items-center gap-2 rounded-md px-3 py-1.5 ${
      active
        ? "bg-accent/15 font-medium text-link"
        : `${draft ? "text-muted/60" : "text-muted"} hover:bg-panel hover:text-foreground`
    }`;

  return (
    <div className="py-3 text-sm">
      <div className="flex items-center justify-between px-4 pb-2">
        <span className="text-[11px] font-semibold tracking-wider text-muted uppercase">Contents</span>
        <button
          type="button"
          onClick={() => setAll(!allOpen)}
          className="flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] text-muted hover:bg-panel hover:text-foreground"
        >
          {allOpen ? <ChevronsDownUp className="size-3.5" /> : <ChevronsUpDown className="size-3.5" />}
          {allOpen ? "Collapse all" : "Expand all"}
        </button>
      </div>

      {overview && (
        <Link
          href={`/${overview.slug}`}
          onClick={onNavigate}
          ref={pathname === `/${overview.slug}` ? activeRef : undefined}
          aria-current={pathname === `/${overview.slug}` ? "page" : undefined}
          className={`mx-2 mb-2 ${linkClass(pathname === `/${overview.slug}`)}`}
        >
          <BookOpen className="size-4 shrink-0" />
          Overview
        </Link>
      )}

      <ul>
        {sections.map((cat, n) => {
          const open = isOpen(cat.slug, cat.docs);
          return (
            <li key={cat.slug} className="border-t border-line/60">
              <button
                type="button"
                onClick={() => setToggled((t) => ({ ...t, [cat.slug]: !open }))}
                aria-expanded={open}
                className="flex w-full items-start gap-2.5 px-4 py-2.5 text-left font-semibold hover:bg-panel"
              >
                <span
                  className={`mt-px flex size-5 shrink-0 items-center justify-center rounded text-[11px] font-bold ${
                    open ? "bg-accent text-zinc-900" : "bg-panel text-muted ring-1 ring-line"
                  }`}
                >
                  {n + 1}
                </span>
                <span className="flex-1 leading-snug">{cat.title}</span>
                <span className="mt-0.5 text-[11px] font-normal text-muted">{cat.docs.length}</span>
                <ChevronRight
                  className={`mt-0.5 size-4 shrink-0 text-muted transition-transform duration-300 ${open ? "rotate-90" : ""}`}
                />
              </button>
              <div
                className={`grid transition-[grid-template-rows,opacity] duration-300 ${
                  open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                }`}
                inert={!open}
              >
                <ul className="ml-[1.6rem] overflow-hidden border-l border-line pb-2">
                  {cat.docs.map((doc, i) => {
                    const active = `/${doc.slug}` === pathname;
                    const heading = doc.group && doc.group !== cat.docs[i - 1]?.group;
                    return (
                      <li key={doc.slug} className="pl-2">
                        {heading && (
                          <p className="px-3 pt-3 pb-1 text-[11px] font-semibold tracking-wider text-muted uppercase">
                            {doc.group}
                          </p>
                        )}
                        <Link
                          href={`/${doc.slug}`}
                          onClick={onNavigate}
                          ref={active ? activeRef : undefined}
                          aria-current={active ? "page" : undefined}
                          className={linkClass(active, doc.draft)}
                          title={doc.draft ? "Still being written" : undefined}
                        >
                          <span className="flex-1">{doc.title}</span>
                          {doc.hasDiagram && <ImageIcon className="size-3.5 shrink-0 opacity-70" aria-label="Has a diagram" />}
                          {doc.draft && <span className="text-[10px] tracking-wide uppercase opacity-70">draft</span>}
                        </Link>
                        {doc.children.length > 0 && (
                          <ul className="mb-1 ml-5 border-l border-line/70">
                            {doc.children.map((child, j) => (
                              <li key={j} className="truncate py-0.5 pl-3 text-xs text-muted" title={child}>
                                {child}
                              </li>
                            ))}
                          </ul>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
