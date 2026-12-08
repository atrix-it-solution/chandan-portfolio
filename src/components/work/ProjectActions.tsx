import type { Project } from "@/content";

export default function ProjectActions({ p }: { p: Project }) {
  return (
    <div className="flex flex-wrap gap-3">
      {p.live && (
        <a
          href={p.live}
          target="_blank"
          rel="noreferrer"
          className="group inline-flex items-center gap-2 rounded-full bg-fg px-5 py-2.5 text-sm font-semibold text-bg"
        >
          Visit live <span className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5">↗</span>
        </a>
      )}
      {p.repo && (
        <a
          href={p.repo}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-2 rounded-full border border-line px-5 py-2.5 text-sm font-semibold hover:bg-glass"
        >
          GitHub
        </a>
      )}
      {!p.live && !p.repo && <span className="label self-center">Private client project</span>}
    </div>
  );
}

export function Tags({ tags }: { tags: string[] }) {
  return (
    <div className="flex flex-wrap gap-2">
      {tags.map((t) => (
        <span key={t} className="rounded-full border border-line px-3 py-1 font-mono text-[10px] uppercase tracking-wider text-muted">
          {t}
        </span>
      ))}
    </div>
  );
}
