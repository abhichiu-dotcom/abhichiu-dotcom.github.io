"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, X } from "lucide-react";
import { site } from "@/content/site";

const links = [
  ["Home", "home"], ["Projects", "projects"], ["About", "about"], ["Tech stack", "stack"], ["Contact", "contact"],
] as const;

export function Nav() {
  const [solid, setSolid] = useState(false);
  const [open, setOpen] = useState(false);
  const [here, setHere] = useState("home");

  useEffect(() => {
    const onScroll = () => {
      setSolid(scrollY > 24);
      const line = innerHeight * 0.4;
      let now = "home";
      for (const [, id] of links) { const el = document.getElementById(id); if (el && el.getBoundingClientRect().top <= line) now = id; }
      if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) now = "contact";
      setHere(now);
    };
    onScroll();
    addEventListener("scroll", onScroll, { passive: true });
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    addEventListener("keydown", esc);
    return () => { removeEventListener("scroll", onScroll); removeEventListener("keydown", esc); };
  }, []);

  return (
    <header className={`fixed inset-x-0 top-0 z-40 border-b transition-colors duration-300 ${solid || open ? "border-line bg-ground/85 backdrop-blur-xl" : "border-transparent"}`}>
      <div className="wrap flex h-16 items-center justify-between">
        <a href="#home" className="group flex min-h-11 items-center gap-2.5 text-[1.0625rem] font-semibold tracking-tight" onClick={() => setOpen(false)}>
          <Mark />
          {site.name}
        </a>
        <nav aria-label="Main" className="hidden md:block">
          <ul className="flex items-center gap-1">
            {links.map(([label, id]) => (
              <li key={id}>
                <a href={`#${id}`} aria-current={here === id ? "true" : undefined} className={`relative flex h-11 items-center rounded-lg px-3.5 text-[0.9375rem] transition-colors ${here === id ? "text-ink" : "text-mute hover:text-ink"}`}>
                  {here === id && <motion.span layoutId="here" className="absolute inset-x-0 inset-y-1 -z-10 rounded-lg bg-ink/10" transition={{ type: "spring", stiffness: 420, damping: 36 }} />}
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <button type="button" className="-mr-2.5 grid size-11 cursor-pointer place-items-center md:hidden" aria-expanded={open} aria-controls="menu" aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen(!open)}>
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>
      <AnimatePresence>
        {open && (
          <motion.nav id="menu" aria-label="Main" className="overflow-hidden md:hidden" initial={{ height: 0 }} animate={{ height: "auto" }} exit={{ height: 0 }} transition={{ duration: 0.3 }}>
            <ul className="wrap pb-6 pt-2">
              {links.map(([label, id]) => (
                <li key={id}><a href={`#${id}`} onClick={() => setOpen(false)} className="title block py-3 text-3xl">{label}</a></li>
              ))}
            </ul>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}

/** A doorway with a small crowd: the Bottleneck idea as a logo. */
function Mark() {
  const dots = [[13, 16, "#ee4b3a"], [18, 12.6, "#f08a3c"], [18, 19.4, "#f08a3c"], [23.5, 16, "#5fe0c0"], [24, 9.2, "#5fe0c0"], [24, 22.8, "#5fe0c0"]] as const;
  return (
    <svg viewBox="4 2 24 28" className="h-6 w-5" aria-hidden="true">
      <path d="M8 4v8M8 20v8" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
      {dots.map(([x, y, c], i) => (
        <circle key={i} cx={x} cy={y} r="2.2" fill={c} className="transition-transform duration-500 group-hover:-translate-x-1.5" style={{ transitionDelay: `${(x - 13) * 16}ms` }} />
      ))}
    </svg>
  );
}
