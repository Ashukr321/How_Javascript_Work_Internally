import Link from "next/link";
import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeRaw from "rehype-raw";
import { resolveHref } from "@/lib/content";

/** Diagrams built by scripts/diagrams.mjs come as a -light/-dark pair; notes link the light one so GitHub shows it too. */
const DIAGRAM_RE = /website\/public(\/diagrams\/[\w-]+)-light\.svg$/;

/** Renders a note's markdown; relative links and images resolve from the note's folder (`dir`). */
export default function Markdown({ body, dir }: { body: string; dir: string }) {
  const components: Components = {
    a({ href = "", children, title }) {
      const r = resolveHref(href, dir);
      if (r.kind === "missing") return <>{children}</>;
      if (r.kind === "doc") return <Link href={r.url}>{children}</Link>;
      const external = r.kind === "external" && /^https?:/.test(href);
      return (
        <a href={r.url} title={title} {...(external ? { target: "_blank", rel: "noreferrer" } : {})}>
          {children}
        </a>
      );
    },
    // <picture> picks the theme from the OS on GitHub; here the site's own toggle decides, see img.
    picture: ({ children }) => <>{children}</>,
    source: () => null,
    img({ src, alt = "", title, width, height }) {
      const diagram = typeof src === "string" && src.match(DIAGRAM_RE)?.[1];
      if (diagram) {
        // Natural size in a sideways scroller, so labels stay readable on phones. Spans, because markdown may wrap it in <p>.
        return (
          <span role="group" aria-label="Diagram" tabIndex={0} className="my-6 block overflow-x-auto">
            {(["light", "dark"] as const).map((theme) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={theme}
                src={`${diagram}-${theme}.svg`}
                alt={alt}
                loading="lazy"
                className={`my-0 max-w-none rounded-lg border border-line ${theme === "dark" ? "hidden dark:block" : "dark:hidden"}`}
              />
            ))}
          </span>
        );
      }
      const r = typeof src === "string" ? resolveHref(src, dir) : { kind: "missing" as const };
      if (r.kind === "missing" || r.kind === "doc") return <>{alt}</>;
      // eslint-disable-next-line @next/next/no-img-element
      return <img src={r.url} title={title} width={width} height={height} alt={alt} loading="lazy" className="rounded-lg border border-line bg-white" />;
    },
    table({ children }) {
      return (
        <div className="overflow-x-auto">
          <table>{children}</table>
        </div>
      );
    },
  };

  return (
    <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeRaw]} components={components}>
      {body}
    </ReactMarkdown>
  );
}
