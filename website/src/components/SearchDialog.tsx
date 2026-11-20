"use client";

import { Command } from "cmdk";
import { useRouter } from "next/navigation";
import { FileText } from "lucide-react";
import type { Nav } from "@/lib/content";

/** Every typed word must appear somewhere; cmdk's fuzzy default matches far too loosely. */
export function matchAllWords(value: string, search: string, keywords: string[] = []) {
  const hay = [value, ...keywords].join(" ").toLowerCase();
  const terms = search.toLowerCase().split(/\s+/).filter(Boolean);
  return terms.every((t) => hay.includes(t)) ? 1 : 0;
}

export default function SearchDialog({
  nav,
  open,
  onOpenChange,
}: {
  nav: Nav;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const router = useRouter();

  return (
    <Command.Dialog
      open={open}
      onOpenChange={onOpenChange}
      label="Search topics"
      filter={matchAllWords}
      className="overflow-hidden rounded-xl border border-line bg-background text-foreground shadow-2xl"
    >
      <Command.Input
        placeholder="Search topics..."
        className="w-full border-b border-line bg-transparent px-4 py-3 text-sm outline-none placeholder:text-muted"
      />
      <Command.List className="max-h-[60vh] overflow-y-auto p-2">
        <Command.Empty className="px-3 py-6 text-center text-sm text-muted">No topics found.</Command.Empty>
        {nav.map((cat) => (
          <Command.Group key={cat.slug} heading={cat.title}>
            {cat.docs.map((doc) => (
              <Command.Item
                key={doc.slug}
                value={doc.slug}
                keywords={[doc.title, cat.title, doc.group ?? "", ...doc.children]}
                onSelect={() => {
                  onOpenChange(false);
                  router.push(`/${doc.slug}`);
                }}
                className="flex cursor-pointer items-center gap-3 rounded-md px-3 py-2 text-sm"
              >
                <FileText className="size-4 shrink-0 text-muted" />
                <span className="truncate">{doc.title}</span>
                {doc.group && <span className="ml-auto shrink-0 text-xs text-muted">{doc.group}</span>}
              </Command.Item>
            ))}
          </Command.Group>
        ))}
      </Command.List>
    </Command.Dialog>
  );
}
