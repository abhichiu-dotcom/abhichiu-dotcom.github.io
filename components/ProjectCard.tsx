"use client";

import { forwardRef, type CSSProperties, type PointerEvent } from "react";
import { motion } from "framer-motion";
import { ArrowUpRight, Plus } from "lucide-react";
import type { Project } from "@/content/projects";
import { openProject } from "@/lib/openProject";

type Size = "wide" | "large" | "small";
const span: Record<Size, string> = {
  wide: "col-span-12",
  large: "col-span-12 lg:col-span-7",
  small: "col-span-12 lg:col-span-5",
};

const light = (e: PointerEvent<HTMLElement>) => {
  const b = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--px", `${e.clientX - b.left}px`);
  e.currentTarget.style.setProperty("--py", `${e.clientY - b.top}px`);
};

export const ProjectCard = forwardRef<HTMLLIElement, { project: Project; size: Size; first: boolean }>(function ProjectCard({ project: p, size, first }, ref) {
  const wide = size === "wide";
  return (
    <motion.li ref={ref} layout className={`${span[size]} flex`} initial={{ opacity: 0, scale: 0.96 }} whileInView={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.96 }} viewport={{ once: true, margin: "0px 0px -60px" }} transition={{ duration: 0.5, ease: [0.2, 0.8, 0.2, 1] }}>
      <article onPointerMove={light} style={{ "--world": p.ground, "--accent": p.accent } as CSSProperties}
        className={`card relative flex w-full flex-col overflow-hidden rounded-2xl ${wide ? "lg:min-h-[31rem] lg:flex-row" : ""}`}>
        <div className={`flex flex-col p-6 sm:p-8 ${wide ? "lg:w-[41%] lg:p-11" : ""}`}>
          <div className="flex items-start justify-between gap-4">
            <div>
              <h3 className={`title ${wide ? "text-[clamp(2rem,3.6vw,3.2rem)]" : "text-[clamp(1.8rem,2.6vw,2.3rem)]"}`}>
                <button type="button" className="open cursor-pointer text-left after:absolute after:inset-0 after:z-10" onClick={() => openProject(p.slug)} aria-haspopup="dialog">{p.name}</button>
              </h3>
              <p className="mt-1.5 text-[0.9375rem] text-ink/70">{p.kind}, {p.year}</p>
            </div>
            <span className="hint grid size-10 shrink-0 place-items-center rounded-full bg-ink/12" aria-hidden="true"><Plus size={18} /></span>
          </div>
          <p className={`mt-5 max-w-[34rem] text-ink/90 ${wide ? "text-lg leading-relaxed" : ""}`}>{p.tagline}</p>
          <p className="mt-4 max-w-[34rem] font-medium text-[var(--accent)]">{p.finding}</p>
          <div className={`mt-6 ${wide ? "lg:mt-auto lg:pt-10" : ""}`}>
            <p className="text-[0.9375rem] text-ink/70">{p.tech.join(", ")}</p>
            <div className="relative z-20 -mx-1 mt-1.5 flex w-fit flex-wrap gap-x-5">
              {p.live && <CardLink href={p.live}>{p.liveLabel ?? "Open the app"}<span className="sr-only"> for {p.name}</span></CardLink>}
              {p.code && <CardLink href={p.code}>Code<span className="sr-only"> for {p.name}</span></CardLink>}
              {!p.live && p.note && <span className="flex min-h-11 items-center px-1 text-[0.9375rem] text-ink/70">{p.note}</span>}
            </div>
          </div>
        </div>
        <div className={`relative flex flex-1 flex-col ${wide ? "min-h-56 pl-6 sm:pl-8 lg:pb-0 lg:pl-0 lg:pt-11" : "pl-6 sm:pl-8"}`}>
          {p.image ? (
            <div className={`shot overflow-hidden rounded-tl-xl ${wide ? "lg:absolute lg:bottom-0 lg:left-0 lg:right-0 lg:top-11" : size === "large" ? "aspect-[16/9.4] w-full flex-1" : "aspect-[16/11.4] w-full flex-1"}`}>
              <img src={p.image.src} alt={p.image.alt} width={p.image.w} height={p.image.h} loading={first ? "eager" : "lazy"} decoding="async" className="h-full w-full object-cover object-left-top" />
            </div>
          ) : (
            <div className={`shot grid flex-1 min-h-60 place-items-center overflow-hidden rounded-tl-xl bg-black/20 text-[clamp(6rem,13vw,11rem)] font-bold leading-none text-[var(--accent)] ${wide ? "" : ""}`} style={{ fontFamily: '"Anek Devanagari Variable", sans-serif' }}>
              <span lang="hi" aria-hidden="true" className="translate-y-[0.06em]">बोली</span>
            </div>
          )}
        </div>
      </article>
    </motion.li>
  );
});

function CardLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener" className="btn min-h-11 px-1 text-[0.9375rem] underline decoration-ink/30 underline-offset-4 hover:decoration-[var(--accent)]">
      {children}<ArrowUpRight size={16} className="out" aria-hidden="true" />
    </a>
  );
}
