"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { categories, projects, type Category } from "@/content/projects";
import { site } from "@/content/site";
import { ProjectCard } from "./ProjectCard";
import { ProjectScene } from "./ProjectScene";
import { Reveal } from "./MotionRoot";

export function Projects() {
  const [filter, setFilter] = useState<Category | "all">("all");

  const filters = useMemo(() => [
    { id: "all" as const, label: "All projects", n: projects.length },
    ...categories.map((c) => ({ ...c, n: projects.filter((p) => p.categories.includes(c.id)).length })).filter((c) => c.n > 0),
  ], []);
  const matches = projects.filter((p) => filter === "all" || p.categories.includes(filter));
  const scenes = matches.slice(0, site.fullScreenProjects), list = matches.slice(site.fullScreenProjects);

  /** Compact cards: a full-width one, then pairs that alternate 7:5 and 5:7. A leftover card fills its row. */
  const span = (i: number) => {
    if (i === 0 || (i === list.length - 1 && i % 2 === 1)) return "wide" as const;
    return [2, 3].includes(i % 4) ? "small" as const : "large" as const;
  };

  return (
    <section id="projects" className="pb-24 pt-24 lg:pb-32 lg:pt-28">
      <div className="wrap">
      <Reveal className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h2 className="title text-[clamp(2.2rem,4.4vw,3.8rem)]">Things I've built</h2>
          <p className="mt-4 max-w-[36rem] text-mute">Open any of them for the story, the test results and the parts that still don't work.</p>
        </div>
        <div role="group" aria-label="Filter projects" className="flex flex-wrap gap-2">
          {filters.map((f) => (
            <button key={f.id} type="button" aria-pressed={filter === f.id} onClick={() => { setFilter(f.id); }}
              className={`relative isolate flex min-h-11 cursor-pointer items-center gap-2 rounded-lg px-4 text-[0.9375rem] font-medium transition-colors ${filter === f.id ? "text-ground" : "text-mute hover:text-ink"}`}>
              {filter === f.id && <motion.span layoutId="filter" className="absolute inset-0 -z-10 rounded-lg bg-ink" transition={{ type: "spring", stiffness: 420, damping: 36 }} />}
              {f.label}<span className="opacity-60">{f.n}</span>
            </button>
          ))}
        </div>
      </Reveal>

      <p className="sr-only" role="status">{matches.length} projects shown</p>
      </div>

      <ul key={filter} className="mt-12 px-2 lg:mt-14 lg:px-4">
        {scenes.map((p, i) => <ProjectScene key={p.slug} project={p} last={i === scenes.length - 1} />)}
      </ul>

      {list.length > 0 && (
        <motion.ul layout className="wrap mt-16 grid grid-cols-12 gap-4 lg:gap-6">
          <AnimatePresence mode="popLayout" initial={false}>
            {list.map((p, i) => <ProjectCard key={p.slug} project={p} size={span(i)} first={false} />)}
          </AnimatePresence>
        </motion.ul>
      )}
    </section>
  );
}
