"use client";

import { useEffect, useRef, type RefObject } from "react";
import { Crowd } from "@/lib/crowd";
import { formations, type Formation, type FormationId } from "@/lib/formations";

type Props = {
  formation: FormationId | Formation;
  /** The element the shape should fill. The canvas itself covers its positioned parent. */
  stage: RefObject<HTMLElement | null>;
  label: string;
  /** Gives the parent access to the live crowd. */
  handle?: RefObject<Crowd | null>;
  /** Clicks on the background open doors or send a shockwave. */
  clickable?: boolean;
  onDoor?: () => void;
  dots?: number;
};

const pick = (f: FormationId | Formation) => (typeof f === "string" ? formations[f] : f);

export function CrowdCanvas({ formation, stage, label, handle, clickable, onDoor, dots = 1250 }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const crowd = useRef<Crowd | null>(null);
  const wanted = useRef(formation);
  const onDoorNow = useRef(onDoor);
  const redraw = useRef<() => void>(() => {});
  wanted.current = formation;
  onDoorNow.current = onDoor;

  useEffect(() => {
    const cv = canvas.current!, ctx = cv.getContext("2d");
    if (!ctx) return;
    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0, last = 0, visible = true, gone = false, scrolled = scrollY;

    const layout = () => {
      const host = cv.parentElement!.getBoundingClientRect(), s = stage.current!.getBoundingClientRect();
      const dpr = Math.min(2, devicePixelRatio || 1);
      cv.width = Math.round(host.width * dpr); cv.height = Math.round(host.height * dpr);
      crowd.current?.layout(host.width, host.height, { x: s.left - host.left, y: s.top - host.top, w: s.width, h: s.height }, dpr);
      crowd.current?.draw();
    };
    const tick = (now: number) => {
      const dt = Math.min(0.034, (now - last) / 1000), moved = scrollY - scrolled;
      last = now; scrolled = scrollY;
      if (moved) crowd.current!.sway(moved);
      crowd.current!.step(dt); crowd.current!.draw();
      frame = requestAnimationFrame(tick);
    };
    const run = () => {
      cancelAnimationFrame(frame);
      if (!crowd.current) return;
      if (calm.matches) { crowd.current.settle(); crowd.current.draw(); return; }
      if (visible) { last = performance.now(); scrolled = scrollY; frame = requestAnimationFrame(tick); }
    };
    redraw.current = run;

    // The word shapes need their fonts before the letters can be measured.
    const fonts = Promise.all([
      document.fonts.load('700 40px "Anek Devanagari Variable"', "बोली"),
      document.fonts.load('800 40px "Mona Sans Variable"', "hello"),
    ]).catch(() => {});
    Promise.race([fonts, new Promise((r) => setTimeout(r, 1500))]).then(() => {
      if (gone) return;
      crowd.current = new Crowd(ctx, innerWidth < 700 ? Math.round(dots * 0.68) : dots, pick(wanted.current));
      if (handle) handle.current = crowd.current;
      layout(); run();
    });

    const sizes = new ResizeObserver(layout);
    sizes.observe(cv.parentElement!); sizes.observe(stage.current!);
    const seen = new IntersectionObserver(([e]) => { visible = e.isIntersecting; run(); });
    seen.observe(cv);

    const host = cv.parentElement!;
    const at = (e: MouseEvent) => { const b = cv.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top] as const; };
    const move = (e: PointerEvent) => { if (e.pointerType !== "touch") crowd.current?.point(...at(e)); };
    const leave = () => crowd.current?.point(null);
    const tap = (e: MouseEvent) => {
      if (!clickable || !crowd.current || (e.target as Element).closest("a, button, p, h1")) return;
      if (crowd.current.tap(...at(e)) === "door") onDoorNow.current?.();
      if (calm.matches) run();
    };
    host.addEventListener("pointermove", move); host.addEventListener("pointerleave", leave); host.addEventListener("click", tap);
    calm.addEventListener("change", run);
    return () => {
      gone = true; cancelAnimationFrame(frame); sizes.disconnect(); seen.disconnect();
      host.removeEventListener("pointermove", move); host.removeEventListener("pointerleave", leave); host.removeEventListener("click", tap);
      calm.removeEventListener("change", run);
      crowd.current = null;
      if (handle) handle.current = null;
    };
  }, [stage, handle, clickable, dots]);

  useEffect(() => {
    if (!crowd.current) return;
    crowd.current.show(pick(formation));
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) redraw.current();
  }, [formation]);

  return <canvas ref={canvas} role="img" aria-label={label} className="pointer-events-none absolute inset-0 h-full w-full" />;
}
