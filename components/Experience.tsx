import { experience } from "@/content/site";
import { Reveal } from "./MotionRoot";

export function Experience() {
  const groups = experience.filter((g) => g.items.length > 0);
  if (!groups.length) return null;
  return (
    <section id="experience" className="bg-raise py-24 lg:py-36">
      <div className="wrap">
        <Reveal><h2 className="title text-[clamp(2.2rem,4.4vw,3.8rem)]">Work and recognition</h2></Reveal>
        <div className="mt-12 grid gap-x-16 gap-y-14 lg:mt-16 lg:grid-cols-2">
          {groups.map((g) => (
            <Reveal key={g.group}>
              <h3 className="border-b border-ink/60 pb-3 text-lg font-semibold">{g.group}</h3>
              <ol>
                {g.items.map((e) => (
                  <li key={e.title} className="grid gap-x-6 border-b border-line py-5 sm:grid-cols-[8.5rem_minmax(0,1fr)]">
                    <span className="text-[0.9375rem] text-mute sm:pt-0.5">{e.when}</span>
                    <div>
                      <p className="font-semibold leading-snug">{e.title}</p>
                      <p className="text-[0.9375rem] text-mute">{e.where}</p>
                      {e.text && <p className="mt-2 text-[0.9375rem] text-ink/85">{e.text}</p>}
                    </div>
                  </li>
                ))}
              </ol>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
