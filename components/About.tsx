import type { CSSProperties } from "react";
import { about, site } from "@/content/site";
import { projects } from "@/content/projects";
import { DotPicture } from "./DotPicture";
import { Reveal } from "./MotionRoot";

export function About() {
  return (
    <section id="about" className="overflow-x-clip bg-raise py-24 lg:py-36">
      <div className="wrap">
        <div className={`grid items-center gap-x-20 gap-y-12 ${site.photo ? "lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]" : ""}`}>
          {site.photo && <DotPicture src={site.photo} alt={`Portrait of ${site.name}`} w={800} h={800} className="w-full max-w-[34rem]" />}
          <div className="max-w-[40rem]">
            <Reveal><h2 className="title text-[clamp(2.2rem,4.2vw,3.7rem)]">{about.title}</h2></Reveal>
            <Reveal delay={0.1} className="mt-7 space-y-5 text-ink/85">{about.paragraphs.map((t) => <p key={t}>{t}</p>)}</Reveal>
          </div>
        </div>

        <h3 className="mt-20 text-xl font-semibold lg:mt-28">Three rules I build by</h3>
        <ul className="mt-6 grid gap-4 lg:grid-cols-3 lg:gap-6">
          {about.principles.map((r, i) => {
            const p = projects.find((x) => x.slug === r.project)!;
            return (
              <li key={r.title}>
                <Reveal delay={i * 0.08} className="h-full">
                  <a href={`#${p.slug}`} style={{ "--world": p.ground, "--accent": p.accent } as CSSProperties} className="group flex h-full flex-col rounded-2xl bg-[var(--world)] p-7 transition-transform duration-300 hover:-translate-y-1 lg:p-8">
                    <Evidence slug={p.slug} />
                    <span className="title mt-7 text-2xl">{r.title}</span>
                    <span className="mt-3 text-ink/85">{r.text}</span>
                    <span className="mt-auto pt-6 text-[0.9375rem] font-medium text-[var(--accent)] underline decoration-transparent underline-offset-4 transition-colors group-hover:decoration-current">See {p.name}</span>
                  </a>
                </Reveal>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

/** A small, true picture for each rule. Numbers come from the projects' own READMEs. */
function Evidence({ slug }: { slug: string }) {
  if (slug === "fine-print")
    return (
      <span className="block h-24" role="img" aria-label="73 of every 100 risky clauses found">
        <span aria-hidden="true" className="grid h-full grid-cols-[repeat(20,minmax(0,1fr))] content-between">
          {Array.from({ length: 100 }, (_, i) => <span key={i} className={`size-2 rounded-full sm:size-2.5 lg:size-2 ${i < 73 ? "bg-[var(--accent)]" : "bg-ink/20"}`} />)}
        </span>
      </span>
    );
  if (slug === "feed-lab")
    return (
      <span className="flex h-24 flex-col justify-center gap-2.5 text-[0.9375rem]">
        {([["Longer at night", 32, "#a08bff"], ["The same", 15, "#8583b8"], ["Longer by day", 29, "#ffb42e"]] as const).map(([l, n, c]) => (
          <span key={l} className="grid grid-cols-[7.5rem_1fr] items-center gap-2 leading-none">
            <span>{l}</span>
            <span className="flex items-center gap-2"><span className="h-3.5 rounded-sm" style={{ width: `${n * 2.3}%`, background: c }} />{n}</span>
          </span>
        ))}
      </span>
    );
  if (slug === "second-take")
    return (
      <span className="flex h-24 items-center" role="img" aria-label="Recordings stay inside your browser">
        <svg viewBox="0 0 260 96" className="h-full w-full max-w-[17rem]" aria-hidden="true">
          <rect x="1.5" y="4" width="257" height="88" rx="10" fill="rgb(0 0 0 / .22)" stroke="currentColor" strokeOpacity=".35" strokeWidth="1.5" />
          <path d="M2 24h256" stroke="currentColor" strokeOpacity=".25" />
          {[14, 24, 34].map((x) => <circle key={x} cx={x} cy="14" r="2.6" fill="currentColor" opacity=".45" />)}
          {[10, 22, 34, 20, 42, 28, 14, 8, 24, 38, 46, 30, 18, 34, 22, 10, 16, 36, 26, 12, 30, 18].map((h, i) => (
            <rect key={i} x={22 + i * 10} y={58 - h / 2} width="5" height={h} rx="2.5" fill="var(--accent)" />
          ))}
        </svg>
      </span>
    );
  return null;
}
