"use client";

import { useEffect } from "react";

export default function SwRegister() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker
      .register("/sw.js")
      .then(() => navigator.serviceWorker.ready)
      .then((reg) => {
        // The first page load happened before the worker existed; hand it those URLs to cache.
        const urls = [location.href, ...performance.getEntriesByType("resource").map((e) => e.name)];
        reg.active?.postMessage({ type: "cache", urls });
      })
      .catch(() => {});
  }, []);
  return null;
}
