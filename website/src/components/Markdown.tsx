import Link from "next/link";
import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeRaw from "rehype-raw";
import { resolveHref } from "@/lib/content";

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
    img({ src, alt = "", title, width, height }) {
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
