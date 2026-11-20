import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft, ChevronRight, Maximize2 } from "lucide-react";
import Markdown from "@/components/Markdown";
import { adjacent, assetUrl, getContent, getDoc, nameToTitle } from "@/lib/content";
import { SITE } from "@/lib/site";

export const dynamicParams = false;

type Props = { params: Promise<{ slug: string[] }> };

export function generateStaticParams() {
  return getContent().docs.map((d) => ({ slug: d.slug.split("/") }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const doc = getDoc((await params).slug.join("/"));
  if (!doc) return {};
  const title = `${doc.title} — ${doc.category}`;
  const description = doc.description || `${doc.title}: notes from ${SITE.name}.`;
  return {
    title,
    description,
    alternates: { canonical: `/${doc.slug}` },
    openGraph: { type: "article", title, description, url: `/${doc.slug}`, siteName: SITE.name, section: doc.category },
    twitter: { card: "summary", title, description },
  };
}

const fileName = (p: string) => p.slice(p.lastIndexOf("/") + 1);

export default async function DocPage({ params }: Props) {
  const doc = getDoc((await params).slug.join("/"));
  if (!doc) notFound();
  const { prev, next } = adjacent(doc.slug);
  const firstInCategory = getContent().categories.find((c) => c.slug === doc.categorySlug)?.docs[0];
  const empty = !doc.body && !doc.explainer && !doc.images.length && !doc.visualizations.length;

  return (
    <article className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1 text-sm text-muted">
        <Link href="/" className="hover:text-foreground">
          {SITE.shortName}
        </Link>
        <ChevronRight className="size-3.5" />
        <Link href={`/${firstInCategory?.slug ?? ""}`} className="hover:text-foreground">
          {doc.category}
        </Link>
        {doc.group && (
          <>
            <ChevronRight className="size-3.5" />
            <span>{doc.group}</span>
          </>
        )}
        <ChevronRight className="size-3.5" />
        <span className="text-foreground">{doc.title}</span>
      </nav>

      <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">{doc.title}</h1>

      <div className="prose mt-6 max-w-5xl prose-zinc dark:prose-invert prose-a:text-link prose-pre:border prose-pre:border-line prose-img:mx-auto">
        {empty && <p className="text-muted italic">This topic is still being written.</p>}
        {doc.body && <Markdown body={doc.body} dir={doc.dir} />}

        {doc.images.map((img) => (
          <figure key={img}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={assetUrl(img)} alt={nameToTitle(fileName(img))} loading="lazy" className="mx-auto rounded-lg border border-line bg-white" />
            <figcaption className="text-center">{nameToTitle(fileName(img))}</figcaption>
          </figure>
        ))}

        {doc.visualizations.map((viz) => (
          <figure key={viz}>
            <iframe
              src={assetUrl(viz)}
              title={nameToTitle(fileName(viz))}
              sandbox="allow-scripts"
              loading="lazy"
              className="h-[70vh] w-full rounded-lg border border-line bg-white"
            />
            <figcaption className="flex items-center justify-between">
              <span>{nameToTitle(fileName(viz))}</span>
              <a href={assetUrl(viz)} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1">
                Open full screen <Maximize2 className="size-3.5" />
              </a>
            </figcaption>
          </figure>
        ))}

        {doc.explainer && (
          <section aria-labelledby="deep-dive">
            {(doc.body || doc.images.length > 0) && (
              <h2 id="deep-dive" className="flex items-center gap-3 border-t border-line pt-8">
                <span className="rounded-md bg-accent px-2 py-0.5 text-xs font-bold tracking-wider text-zinc-900 uppercase">
                  Deep dive
                </span>
              </h2>
            )}
            <Markdown body={doc.explainer} dir={doc.dir} />
          </section>
        )}
      </div>

      <nav className="mt-12 grid gap-4 border-t border-line pt-6 sm:grid-cols-2">
        {prev ? (
          <Link href={`/${prev.slug}`} className="rounded-xl border border-line p-4 hover:border-muted">
            <span className="flex items-center gap-1 text-xs text-muted">
              <ChevronLeft className="size-3.5" /> Previous
            </span>
            <span className="mt-1 block font-medium">{prev.title}</span>
          </Link>
        ) : (
          <span />
        )}
        {next && (
          <Link href={`/${next.slug}`} className="rounded-xl border border-line p-4 text-right hover:border-muted">
            <span className="flex items-center justify-end gap-1 text-xs text-muted">
              Next <ChevronRight className="size-3.5" />
            </span>
            <span className="mt-1 block font-medium">{next.title}</span>
          </Link>
        )}
      </nav>
    </article>
  );
}
