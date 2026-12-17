"use client";

import { useSyncExternalStore } from "react";
import { RotateCcw, ZoomIn, ZoomOut } from "lucide-react";

const DEFAULT = 100;
const MIN = 70;
const MAX = 160;
const STEP = 10;

const listeners = new Set<() => void>();
const subscribe = (fn: () => void) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};
// --zoom on <html> is the single source of truth; the script in the root layout restores it before paint.
const getZoom = () => parseInt(document.documentElement.style.getPropertyValue("--zoom"), 10) || DEFAULT;

function setZoom(value: number) {
  const zoom = Math.min(MAX, Math.max(MIN, value));
  document.documentElement.style.setProperty("--zoom", `${zoom}%`);
  try {
    localStorage.setItem("zoom", String(zoom));
  } catch {}
  listeners.forEach((fn) => fn());
}

// aria-disabled, not disabled: a button that disables itself at the limit would drop keyboard focus.
const BUTTON =
  "rounded-[7px] p-2 text-muted hover:bg-panel hover:text-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-link aria-disabled:cursor-not-allowed aria-disabled:opacity-40";

export default function ZoomControls() {
  const zoom = useSyncExternalStore(subscribe, getZoom, () => DEFAULT);

  return (
    <div
      role="group"
      aria-label="Page zoom"
      className="hidden shrink-0 items-center rounded-lg border border-line min-[375px]:flex"
    >
      <button
        type="button"
        onClick={() => setZoom(zoom - STEP)}
        aria-label="Zoom out"
        title="Zoom out"
        aria-disabled={zoom <= MIN}
        className={BUTTON}
      >
        <ZoomOut className="size-4" />
      </button>
      <output className="hidden w-11 text-center text-xs text-muted tabular-nums sm:block">{zoom}%</output>
      <button
        type="button"
        onClick={() => setZoom(zoom + STEP)}
        aria-label="Zoom in"
        title="Zoom in"
        aria-disabled={zoom >= MAX}
        className={BUTTON}
      >
        <ZoomIn className="size-4" />
      </button>
      <button type="button" onClick={() => setZoom(DEFAULT)} aria-label="Reset zoom" title="Reset zoom" className={BUTTON}>
        <RotateCcw className="size-4" />
      </button>
    </div>
  );
}
