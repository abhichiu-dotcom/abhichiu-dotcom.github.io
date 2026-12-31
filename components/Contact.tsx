"use client";

import { useRef, useState } from "react";
import { ArrowUpRight, Check, Copy } from "lucide-react";
import { contact, site } from "@/content/site";
import { CrowdCanvas } from "./CrowdCanvas";
import { Reveal } from "./MotionRoot";

export function Contact() {
  const stage = useRef<HTMLDivElement>(null);
  const [copied, setCopied] = useState<"" | "yes" | "no">("");
  const copy = async () => {
    try { await navigator.clipboard.writeText(site.email ?? ""); setCopied("yes"); } catch { setCopied("no"); }
    setTimeout(() => setCopied(""), 2400);
  };

  return (
    <section id="contact" className="relative overflow-hidden bg-[radial-gradient(70rem_40rem_at_50%_0%,#17352f,transparent_75%)]">
      <CrowdCanvas formation="hello" stage={stage} clickable label="The word hello, drawn by a crowd of moving dots" />
      <div className="wrap relative pb-8 pt-10 lg:pt-16">
        <div ref={stage} className="mx-auto -mb-[14%] -mt-[12%] aspect-[100/75] w-full max-w-4xl lg:-mb-[10rem] lg:-mt-[8rem]" />
        <Reveal className="mx-auto mt-4 max-w-3xl text-center">
          <h2 className="title text-[clamp(2.2rem,4.8vw,4rem)]">{contact.title}</h2>
          <p className="mx-auto mt-5 max-w-[34rem] text-ink/80">{contact.text}</p>
          <div className="mt-9 flex flex-wrap justify-center gap-3">
            {site.email && (
              <>
                <a href={`mailto:${site.email}`} className="btn btn-solid min-h-14 px-6 text-lg">{site.email}</a>
                <button type="button" onClick={copy} className="btn btn-line min-h-14">
                  {copied === "yes" ? <Check size={18} /> : <Copy size={18} />}
                  <span role="status">{copied === "yes" ? "Copied" : copied === "no" ? "Select the address to copy it" : "Copy"}</span>
                </button>
              </>
            )}
            {!site.email && [...site.socials].reverse().map((s, i) => (
              <a key={s.label} href={s.href} target="_blank" rel="me noopener" className={`btn min-h-14 px-6 text-lg ${i ? "btn-line" : "btn-solid"}`}>{i ? `See my ${s.label}` : `Message me on ${s.label}`} <ArrowUpRight size={19} className="out" /></a>
            ))}
          </div>
        </Reveal>
        <footer className="mt-24 flex flex-col gap-4 border-t border-line pt-6 text-[0.9375rem] text-mute sm:flex-row sm:items-center sm:justify-between lg:mt-32">
          <p>{site.name}. Made of about 1,300 dots.</p>
          <ul className="-mx-1 flex flex-wrap gap-x-6">
            {site.socials.map((s) => (
              <li key={s.label}><a href={s.href} target="_blank" rel="me noopener" className="btn min-h-11 px-1 text-ink hover:text-[#5fe0c0]">{s.label} <ArrowUpRight size={16} className="out" aria-hidden="true" /></a></li>
            ))}
          </ul>
        </footer>
      </div>
    </section>
  );
}
