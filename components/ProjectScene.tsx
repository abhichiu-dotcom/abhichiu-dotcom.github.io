"use client";

import { useRef, type CSSProperties } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import type { Project } from "@/content/projects";
import { openProject } from "@/lib/openProject";
import { BoliPlayground } from "./BoliPlayground";
import { CrowdCanvas } from "./CrowdCanvas";
import { DotPicture } from "./DotPicture";

/** One project, one full screen. Scenes pin in place and the next one slides over. */
export function ProjectScene({ project: p, last }: { project: Project; last: boolean }) {
  const slot = useRef<HTMLLIElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const calm = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: slot, offset: ["end end", "end start"] });
  const scale = useTransform(scrollYProgress, [0, 1], [1, 0.9]);
  const dim = useTransform(scrollYProgress, [0, 1], [0, 0.65]);

  return (
    <li ref={slot} className={`scene-slot ${last ? "scene-last" : ""}`}>
      <div className="scene-pin">
        <motion.article style={{ scale: calm || last ? 1 : scale, "--world": p.ground, "--accent": p.accent } as unknown as CSSProperties} className="scene relative flex origin-top flex-col justify-center overflow-hidden rounded-t-[1.75rem] lg:rounded-[1.75rem]">
          <div className="wrap grid grid-cols-1 items-center gap-x-14 gap-y-10 py-14 lg:grid-cols-[minmax(0,4.3fr)_minmax(0,7fr)] lg:py-10">
            <div className="relative z-10">
              <p className="text-ink/75">{p.kind}</p>
              <h3 className="display mt-2 text-[clamp(2.7rem,5.4vw,5rem)]">{p.name}</h3>
              <p className="mt-5 max-w-[30rem] text-lg leading-relaxed text-ink/90">{p.tagline}</p>
              <p className="mt-5 max-w-[30rem] font-medium text-[var(--accent)]">{p.finding}</p>
              <div className="mt-8 flex flex-wrap items-center gap-2.5">
                <button type="button" aria-haspopup="dialog" onClick={() => openProject(p.slug)} className="btn btn-solid">How it works<span className="sr-only">: {p.name}</span></button>
                {p.live && <a href={p.live} target="_blank" rel="noopener" className="btn btn-line">{p.liveLabel ?? "Open the app"}<span className="sr-only">: {p.name}</span> <ArrowUpRight size={18} className="out" /></a>}
                {p.code && <a href={p.code} target="_blank" rel="noopener" className="btn px-1.5 underline decoration-ink/30 underline-offset-4 hover:decoration-[var(--accent)]">Code<span className="sr-only">: {p.name}</span></a>}
                {!p.live && p.note && <span className="text-[0.9375rem] text-ink/75">{p.note}</span>}
              </div>
              <p className="mt-8 max-w-[30rem] text-[0.9375rem] text-ink/70">{p.tech.join(", ")}</p>
            </div>
            {p.playground ? <BoliPlayground /> : p.image ? (
              <DotPicture src={p.image.src} alt={p.image.alt} w={p.image.w} h={p.image.h} className="scene-shot w-full lg:w-[calc(100%+3vw)]" />
            ) : (
              <div ref={stage} className="aspect-[4/3] w-full" />
            )}
          </div>
          {!p.image && !p.playground && <CrowdCanvas formation={p.formation} stage={stage} label={`${p.name}: ${p.caption}`} clickable />}
          <motion.div aria-hidden="true" style={{ opacity: calm || last ? 0 : dim }} className="pointer-events-none absolute inset-0 z-20 bg-ground" />
        </motion.article>
      </div>
    </li>
  );
}
