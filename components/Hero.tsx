"use client";

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { AnimatePresence, motion, useInView } from "framer-motion";
import { ArrowDown, ArrowRight, Pause, Play } from "lucide-react";
import { projects } from "@/content/projects";
import { site } from "@/content/site";
import { formations } from "@/lib/formations";
import { openProject, useOpenProject } from "@/lib/openProject";
import type { Crowd } from "@/lib/crowd";
import { CrowdCanvas } from "./CrowdCanvas";

/** Doors the button adds, for anyone not using a mouse. */
const spare = [["right", 37], ["top", 55]] as const;

const shown = projects.slice(0, site.fullScreenProjects);

export function Hero() {
  const [at, setAt] = useState(0);
  const [playing, setPlaying] = useState(true);
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const inView = useInView(root, { amount: 0.3 });
  const reading = useOpenProject();
  const p = shown[at];

  const crowd = useRef<Crowd | null>(null);
  const [packed, setPacked] = useState(0);
  const [doors, setDoors] = useState(1);
  const playable = p.formation === "crowd";

  useEffect(() => {
    if (!playable || !inView) return;
    const t = setInterval(() => { if (crowd.current) { setPacked(crowd.current.packed); setDoors(crowd.current.doors.length); } }, 250);
    return () => clearInterval(t);
  }, [playable, inView]);

  const nextDoor = () => {
    setPlaying(false);
    const c = crowd.current;
    if (!c) return;
    if (c.doors.length > spare.length) c.show(formations.crowd);
    else { const [wall, at] = spare[c.doors.length - 1]; c.open(wall, at); }
    setDoors(c.doors.length);
  };

  const pick = (i: number) => { setAt(i); setPlaying(false); };
  const keys = (e: KeyboardEvent) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const i = (at + step + shown.length) % shown.length;
    pick(i);
    tabs.current[i]?.focus();
  };

  return (
    <section ref={root} id="home" className="world hero-light relative flex min-h-[100svh] flex-col overflow-hidden pt-16 lg:max-h-[68rem]" style={{ "--world": p.ground, "--accent": p.accent } as CSSProperties}>
      <CrowdCanvas formation={p.formation} stage={stage} handle={crowd} clickable onDoor={() => setPlaying(false)} dots={1350} label={`${p.name}, drawn by a crowd of moving dots. ${p.caption}`} />

      <div className="wrap relative grid flex-1 items-center gap-x-6 gap-y-8 pt-8 lg:pt-2 lg:grid-cols-[minmax(0,5fr)_minmax(0,6.4fr)]">
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, ease: [0.2, 0.8, 0.2, 1] }}>
          {site.status && (
            <p className="mb-6 flex items-center gap-3 text-[0.9375rem] text-ink/85">
              <span className="pulse size-2 shrink-0 rounded-full bg-[#5fe0c0]" aria-hidden="true" />
              {site.status}
            </p>
          )}
          <h1 className="display text-[clamp(2.7rem,5.6vw,5.1rem)]">
            {site.headline.map((l) => <span key={l} className="block">{l} </span>)}
          </h1>
          <p className="mt-6 max-w-[34rem] text-[1.0625rem] leading-relaxed text-ink/80 lg:text-lg">{site.intro}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href="#projects" className="btn btn-solid">Explore my work <ArrowDown size={18} className="down" /></a>
            <a href="#contact" className="btn btn-line">Get in touch</a>
          </div>
        </motion.div>

        <div className="flex flex-col">
          <div ref={stage} className="aspect-[100/75] w-full xl:-mr-10 xl:w-[calc(100%+2.5rem)]" />
          <div className="relative mt-3 min-h-[8rem] lg:pl-[12%]">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div key={p.slug} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.28 }} className="flex flex-wrap items-start justify-between gap-x-8 gap-y-1">
                <p className="max-w-[30rem] flex-1 basis-64 text-[0.9375rem] leading-normal text-ink/85">{p.caption}</p>
                {playable && (
                  <div className="order-last flex w-full items-center gap-x-5">
                    <p className="flex items-baseline gap-2"><span className="title w-[2.1em] text-right text-3xl tabular-nums" style={{ color: packed > 25 ? "#ff7a68" : p.accent }}>{packed}</span><span className="text-[0.9375rem] text-ink/75">people in danger</span></p>
                    <button type="button" onClick={nextDoor} className="btn btn-line min-h-11 px-4 text-[0.9375rem]">{doors > spare.length ? "Reset the doors" : "Open a door"}</button>
                  </div>
                )}
                <button type="button" onClick={() => openProject(p.slug)} className="btn -my-2 -ml-1 px-1 text-[0.9375rem] text-[var(--accent)] hover:text-ink">
                  See {p.name} <ArrowRight size={17} />
                </button>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>

      <div className="wrap relative flex items-end gap-3 pb-6 pt-4">
        <div role="tablist" aria-label="Choose a project for the crowd to draw" onKeyDown={keys} className="no-bar flex flex-1 gap-2 overflow-x-auto lg:gap-3">
          {shown.map((q, i) => (
            <button key={q.slug} ref={(el) => { tabs.current[i] = el; }} type="button" role="tab" aria-selected={i === at} tabIndex={i === at ? 0 : -1} onClick={() => pick(i)}
              className={`group relative min-h-12 min-w-[8.2rem] flex-1 cursor-pointer whitespace-nowrap pt-3 text-left text-[0.9375rem] font-medium transition-colors lg:min-w-0 ${i === at ? "text-ink" : "text-ink/60 hover:text-ink"}`}>
              <span className="absolute inset-x-0 top-0 h-0.5 overflow-hidden rounded bg-ink/20 transition-colors group-hover:bg-ink/45" aria-hidden="true">
                {i === at && (playing
                  ? <span className="rail-fill block h-full bg-[var(--accent)]" data-hold={!inView || !!reading} onAnimationEnd={() => setAt((at + 1) % shown.length)} />
                  : <span className="block h-full bg-[var(--accent)]" />)}
              </span>
              {q.name}
            </button>
          ))}
        </div>
        <button type="button" onClick={() => setPlaying(!playing)} aria-label={playing ? "Stop switching projects" : "Switch projects automatically"} className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-lg text-ink/70 transition-colors hover:bg-ink/10 hover:text-ink motion-reduce:hidden">
          {playing ? <Pause size={17} /> : <Play size={17} />}
        </button>
      </div>
    </section>
  );
}
