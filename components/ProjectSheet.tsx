"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { ArrowRight, ArrowUpRight, X } from "lucide-react";
import { projects } from "@/content/projects";
import { BoliPlayground } from "./BoliPlayground";
import { closeProject, openProject, useOpenProject } from "@/lib/openProject";

/** The detail view for one project. */
export function ProjectSheet() {
  const p = useOpenProject();
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const el = ref.current!;
    if (p && !el.open) el.showModal();
    if (!p && el.open) el.close();
    el.scrollTop = 0;
  }, [p]);

  const next = p && projects[(projects.indexOf(p) + 1) % projects.length];

  return (
    <dialog ref={ref} className="sheet" aria-labelledby="sheet-title" onCancel={(e) => { e.preventDefault(); closeProject(); }} onClick={(e) => e.target === ref.current && closeProject()}>
      {p && next && (
        <div key={p.slug} style={{ "--world": p.ground, "--accent": p.accent } as CSSProperties}>
          <div className="sticky top-0 z-10 flex h-0 justify-end">
            <button type="button" autoFocus onClick={closeProject} aria-label="Close" className="m-4 grid size-11 cursor-pointer place-items-center rounded-full bg-ground/70 backdrop-blur transition-colors hover:bg-ground"><X size={20} /></button>
          </div>

          <header className="bg-[var(--world)] px-6 pb-8 pt-12 sm:px-12 sm:pt-14">
            <p className="text-[0.9375rem] text-ink/75">{p.kind}, {p.year}</p>
            <h2 id="sheet-title" className="display mt-2 pr-10 text-[clamp(2.4rem,6vw,4.2rem)]">{p.name}</h2>
            <p className="mt-5 max-w-[40rem] text-lg leading-relaxed text-ink/90">{p.tagline}</p>
            {(p.live || p.code) && (
              <div className="mt-7 flex flex-wrap gap-3">
                {p.live && <a href={p.live} target="_blank" rel="noopener" className="btn btn-solid">{p.liveLabel ?? "Open the app"} <ArrowUpRight size={18} className="out" /></a>}
                {p.code && <a href={p.code} target="_blank" rel="noopener" className="btn btn-line">View the code <ArrowUpRight size={18} className="out" /></a>}
              </div>
            )}
            {p.note && <p className="mt-4 text-[0.9375rem] text-ink/75">{p.note}</p>}
          </header>

          {p.image && <div className="bg-[linear-gradient(var(--world)_50%,transparent_50%)] px-6 sm:px-12"><img src={p.image.src} alt={p.image.alt} width={p.image.w} height={p.image.h} className="h-auto w-full rounded-xl shadow-2xl ring-1 ring-white/10" /></div>}

          {p.playground && <div className="overflow-hidden bg-[var(--world)] px-6 pb-10 sm:px-12"><BoliPlayground /></div>}

          <div className="px-6 py-12 sm:px-12 sm:py-16">
            <p className="title max-w-[44rem] text-[clamp(1.5rem,3vw,2.1rem)] text-[var(--accent)]">{p.finding}</p>
            <div className="mt-8 max-w-[42rem] space-y-4 text-ink/90">{p.story.map((s) => <p key={s}>{s}</p>)}</div>

            <div className="mt-12 grid gap-x-12 gap-y-10 border-t border-line pt-10 md:grid-cols-2">
              <Points title="How I checked it" items={p.checked} />
              <Points title="Where it falls short" items={p.limits} />
            </div>

            {p.gallery.length > 0 && (
              <div className="mt-14 space-y-8">
                {p.gallery.map((g) => (
                  <figure key={g.src}>
                    <img src={g.src} alt="" width={g.w} height={g.h} loading="lazy" className="h-auto w-full rounded-xl ring-1 ring-white/10" />
                    <figcaption className="mt-3 text-[0.9375rem] text-mute">{g.alt}</figcaption>
                  </figure>
                ))}
              </div>
            )}

            <p className="mt-12 text-mute">Built with {new Intl.ListFormat("en").format(p.tech)}.</p>
          </div>

          <button type="button" onClick={() => openProject(next.slug)} style={{ "--world": next.ground, "--accent": next.accent } as CSSProperties} className="group flex w-full cursor-pointer items-center justify-between gap-6 bg-[var(--world)] px-6 py-9 text-left sm:px-12">
            <span><span className="text-[0.9375rem] text-ink/75">Next project</span><span className="title block text-3xl">{next.name}</span></span>
            <ArrowRight className="shrink-0 transition-transform duration-300 group-hover:translate-x-2" />
          </button>
        </div>
      )}
    </dialog>
  );
}

function Points({ title, items }: { title: string; items: string[] }) {
  if (!items.length) return null;
  return (
    <div>
      <h3 className="text-lg font-semibold">{title}</h3>
      <ul className="mt-4 space-y-3.5 text-ink/85">{items.map((i) => <li key={i}>{i}</li>)}</ul>
    </div>
  );
}
