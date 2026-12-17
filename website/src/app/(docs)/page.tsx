import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getContent } from "@/lib/content";
import { SITE } from "@/lib/site";

export default function Home() {
  const { categories, docs } = getContent();

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-10 lg:py-16">
      <p className="inline-block rounded-full border border-line bg-panel px-3 py-1 text-xs font-medium text-muted">
        {docs.length} topics · {categories.length} categories
      </p>
      <h1 className="mt-5 text-4xl font-bold tracking-tight text-balance sm:text-5xl">{SITE.name}</h1>
      <p className="mt-4 max-w-2xl text-lg text-muted">{SITE.description}</p>
      {docs[0] && (
        <Link
          href={`/${docs[0].slug}`}
          className="mt-8 inline-flex items-center gap-2 rounded-lg bg-foreground px-4 py-2 text-sm font-semibold text-background hover:opacity-90"
        >
          Start reading <ArrowRight className="size-4" />
        </Link>
      )}

      <div role="group" aria-label="Mind map of all sections" tabIndex={0} className="mt-14 overflow-x-auto">
        {["light", "dark"].map((theme) => (
          // <object>, not <img>, so the links inside the SVG work.
          <object
            key={theme}
            type="image/svg+xml"
            data={`/diagrams/mind-map-${theme}.svg`}
            aria-label="Mind map: each box opens that section"
            className={`mx-auto max-w-none rounded-xl border border-line ${theme === "dark" ? "hidden dark:block" : "dark:hidden"}`}
          />
        ))}
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((cat) => (
          <section key={cat.slug} className="rounded-xl border border-line bg-panel p-5">
            <h2 className="font-semibold">{cat.title}</h2>
            <ul className="mt-3 space-y-1.5 text-sm">
              {cat.docs.map((doc) => (
                <li key={doc.slug}>
                  <Link href={`/${doc.slug}`} className="text-muted hover:text-link">
                    {doc.title}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
