"use client";

import Link from "next/link";
import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { Braces, Moon, PanelLeft, Search, Sun, X } from "lucide-react";
import type { Nav } from "@/lib/content";
import { SITE } from "@/lib/site";
import Sidebar from "./Sidebar";
import SearchDialog from "./SearchDialog";
import ZoomControls from "./ZoomControls";

const isTyping = (el: EventTarget | null) =>
  el instanceof HTMLElement && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName));

const noop = () => () => {};
const useModKey = () =>
  useSyncExternalStore(
    noop,
    () => (/Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent) ? "⌘" : "Ctrl"),
    () => "Ctrl",
  );

function toggleTheme() {
  const dark = document.documentElement.classList.toggle("dark");
  try {
    localStorage.setItem("theme", dark ? "dark" : "light");
  } catch {}
}

export default function DocsShell({ nav, children }: { nav: Nav; children: React.ReactNode }) {
  const [desktopOpen, setDesktopOpen] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const mod = useModKey();

  const toggleSidebar = useCallback(() => {
    if (window.matchMedia("(min-width: 1024px)").matches) setDesktopOpen((o) => !o);
    else setMobileOpen((o) => !o);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const mod = e.ctrlKey || e.metaKey;
      if (mod && e.code === "KeyK") {
        e.preventDefault();
        setSearchOpen(true);
      } else if (mod && e.code === "KeyB") {
        e.preventDefault();
        toggleSidebar();
      } else if (e.code === "Slash" && !mod && !e.altKey && !isTyping(e.target)) {
        e.preventDefault();
        if (e.shiftKey) toggleSidebar();
        else setSearchOpen(true);
      } else if (e.key === "Escape") {
        setMobileOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [toggleSidebar]);

  const closeMobile = () => setMobileOpen(false);

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-40 flex h-14 items-center gap-2 border-b border-line bg-background/90 px-3 backdrop-blur sm:px-4">
        <Link href="/" className="flex shrink-0 items-center gap-2 font-semibold lg:w-60">
          <Braces className="size-5 text-link" aria-hidden />
          <span className="truncate text-sm">{SITE.shortName}</span>
        </Link>
        <button
          type="button"
          onClick={toggleSidebar}
          aria-label="Toggle sidebar"
          title="Toggle sidebar (Shift+/)"
          className="rounded-md p-2 text-muted hover:bg-panel hover:text-foreground"
        >
          <PanelLeft className="size-4" />
        </button>
        <button
          type="button"
          onClick={() => setSearchOpen(true)}
          className="flex min-w-0 flex-1 items-center gap-2 rounded-lg border border-line bg-panel px-3 py-1.5 text-sm text-muted hover:text-foreground sm:max-w-xs"
        >
          <Search className="size-4 shrink-0" />
          <span className="truncate">Search topics...</span>
          <kbd className="ml-auto hidden shrink-0 rounded border border-line px-1.5 font-mono text-[11px] sm:inline">
            {mod} K
          </kbd>
        </button>
        <div className="ml-auto flex shrink-0 items-center gap-2">
          <ZoomControls />
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="rounded-md p-2 text-muted hover:bg-panel hover:text-foreground"
          >
            <Sun className="hidden size-4 dark:block" />
            <Moon className="size-4 dark:hidden" />
          </button>
        </div>
      </header>

      <div className="flex">
        {/* Desktop: width animates; the fixed-width inner wrapper stops the links reflowing. */}
        <aside
          className={`sticky top-14 hidden h-[calc(100vh-3.5rem)] shrink-0 overflow-hidden border-line transition-[width,visibility] duration-300 lg:block ${
            desktopOpen ? "w-64 border-r" : "invisible w-0"
          }`}
          inert={!desktopOpen}
        >
          <div className="h-full w-64 overflow-y-auto">
            <Sidebar nav={nav} />
          </div>
        </aside>

        {/* Mobile: off-canvas drawer. */}
        <div className={`fixed inset-0 z-50 lg:hidden ${mobileOpen ? "" : "pointer-events-none"}`} inert={!mobileOpen}>
          <div
            onClick={closeMobile}
            className={`absolute inset-0 bg-black/60 transition-opacity duration-300 ${mobileOpen ? "opacity-100" : "opacity-0"}`}
          />
          <nav
            aria-label="Topics"
            className={`absolute inset-y-0 left-0 flex w-72 max-w-[85vw] flex-col border-r border-line bg-background transition-transform duration-300 ${
              mobileOpen ? "translate-x-0" : "-translate-x-full"
            }`}
          >
            <div className="flex h-14 items-center justify-between border-b border-line px-4">
              <span className="text-sm font-semibold">{SITE.shortName}</span>
              <button type="button" onClick={closeMobile} aria-label="Close menu" className="rounded-md p-2 text-muted hover:bg-panel">
                <X className="size-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto">
              <Sidebar nav={nav} onNavigate={closeMobile} />
            </div>
          </nav>
        </div>

        <main className="min-w-0 flex-1 wrap-break-word [zoom:var(--zoom,100%)]">{children}</main>
      </div>

      <SearchDialog nav={nav} open={searchOpen} onOpenChange={setSearchOpen} />
    </div>
  );
}
