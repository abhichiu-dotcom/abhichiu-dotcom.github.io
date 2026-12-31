"use client";

import { useMemo, useRef, useState } from "react";
import { projects } from "@/content/projects";
import { skills, type Skill } from "@/content/site";
import { logo } from "@/lib/formations";
import { openProject } from "@/lib/openProject";
import { CrowdCanvas } from "./CrowdCanvas";
import { Reveal } from "./MotionRoot";
import { TechIcon, iconPath } from "./TechIcon";

const groups = skills.filter((g) => g.items.length > 0);

/** Pick a tool and the crowd draws its logo, in the colors of the projects that use it. */
export function Stack() {
  const [skill, setSkill] = useState<Skill>(groups[1]?.items[0] ?? groups[0].items[0]);
  const stage = useRef<HTMLDivElement>(null);
  const used = projects.filter((p) => skill.usedIn.includes(p.slug));
  const shape = useMemo(() => {
    const colors = projects.filter((p) => skill.usedIn.includes(p.slug)).map((p) => p.accent);
    return logo(skill.name, iconPath(skill.icon), colors.length ? colors : ["#f1f5f1"]);
  }, [skill]);

  return (
    <section id="stack" className="wrap py-24 lg:py-32">
      <Reveal>
        <h2 className="title text-[clamp(2.2rem,4.4vw,3.8rem)]">What I work with</h2>
        <p className="mt-4 max-w-[36rem] text-mute">Pick a tool. The crowd draws its logo in the colors of the projects that use it.</p>
      </Reveal>

      <div className="mt-8 grid gap-x-16 gap-y-6 lg:mt-12 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] lg:items-center">
        <div className="sticky top-16 z-10 -mx-5 bg-ground px-5 pb-3 lg:relative lg:top-0 lg:order-2 lg:m-0 lg:bg-transparent lg:p-0">
          <div className="relative">
            <CrowdCanvas formation={shape} stage={stage} clickable label={`The ${skill.name} logo, drawn by a crowd of dots`} />
            <div ref={stage} className="mx-auto aspect-[100/75] w-[58%] lg:w-full" />
          </div>
          <div className="relative text-center lg:mt-4" role="status">
            <p className="title text-2xl lg:text-4xl">{skill.name}</p>
            <p className="mt-1 min-h-[3.2em] text-[0.9375rem] text-mute lg:mt-3 lg:text-base">
              {used.length ? used.map((p, i) => (
                <span key={p.slug}>
                  {i > 0 && (i === used.length - 1 ? " and " : ", ")}
                  <button type="button" onClick={() => openProject(p.slug)} className="cursor-pointer font-medium underline decoration-transparent underline-offset-4 transition-colors hover:decoration-current" style={{ color: p.accent }}>{p.name}</button>
                </span>
              )) : "I use it, but not in these projects."}
            </p>
          </div>
        </div>

        <div className="divide-y divide-line border-y border-line">
          {groups.map((g) => (
            <div key={g.group} className="grid gap-3 py-5 sm:grid-cols-[9.5rem_minmax(0,1fr)]">
              <h3 className="text-[0.9375rem] font-medium text-mute sm:pt-2.5">{g.group}</h3>
              <ul className="flex flex-wrap gap-2">
                {g.items.map((s) => (
                  <li key={s.name}>
                    <button type="button" aria-pressed={s === skill} onClick={() => setSkill(s)} className={`flex min-h-11 cursor-pointer items-center gap-2.5 rounded-lg px-3.5 text-[0.9375rem] font-medium transition-colors duration-200 ${s === skill ? "bg-ink text-ground" : "bg-raise text-ink hover:bg-ink/15"}`}>
                      <TechIcon name={s.icon} />{s.name}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
