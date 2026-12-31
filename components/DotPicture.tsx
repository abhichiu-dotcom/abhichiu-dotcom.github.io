"use client";

import { useEffect, useRef } from "react";
import grids from "@/content/dots.json";

type Grid = { cols: number; rows: number; px: string };
type Props = { src: string; alt: string; w: number; h: number; className?: string; eager?: boolean };

/**
 * A picture that puts itself together from colored dots as it scrolls into view.
 * Afterwards the dots part around the pointer. The plain image is always underneath,
 * so it still shows without scripts and for anyone who prefers less motion.
 */
export function DotPicture({ src, alt, w, h, className = "", eager }: Props) {
  const frame = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const image = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const grid = (grids as Record<string, Grid>)[src];
    const cv = canvas.current!, el = frame.current!, img = image.current!, ctx = cv.getContext("2d");
    if (!grid || !ctx || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const raw = atob(grid.px), n = grid.cols * grid.rows;
    const color: string[] = [], sx = new Float32Array(n), sy = new Float32Array(n), wait = new Float32Array(n), spin = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const v = raw.charCodeAt(i * 2) | (raw.charCodeAt(i * 2 + 1) << 8);
      color.push(`rgb(${((v >> 11) * 255 / 31) | 0} ${(((v >> 5) & 63) * 255 / 63) | 0} ${((v & 31) * 255 / 31) | 0})`);
      const cx = (i % grid.cols) / grid.cols - 0.5, cy = Math.floor(i / grid.cols) / grid.rows - 0.5;
      const turn = Math.atan2(cy, cx) + (Math.random() - 0.5) * 1.6, far = 0.25 + Math.random() * 0.75;
      sx[i] = Math.cos(turn) * far; sy[i] = Math.sin(turn) * far;
      spin[i] = (Math.random() - 0.5) * 2;
      wait[i] = Math.min(1, Math.hypot(cx, cy) * 0.9 + Math.random() * 0.4);
    }

    let raf = 0, visible = false, shown = -1, p = 0, lens = 0, over = false, mx = 0, my = 0, W = 0, H = 0, dpr = 1;
    const PAD = 0.3; // room around the picture for dots still on their way
    const size = () => {
      W = el.clientWidth; H = el.clientHeight; dpr = Math.min(1.5, devicePixelRatio || 1);
      cv.width = Math.round(W * (1 + 2 * PAD) * dpr); cv.height = Math.round(H * (1 + 2 * PAD) * dpr);
      shown = -1;
    };
    const target = () => { const top = el.getBoundingClientRect().top; return Math.max(0, Math.min(1, (innerHeight * 0.98 - top) / Math.min(innerHeight * 0.62, innerHeight * 0.98 - 64))); };

    const draw = () => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, cv.width, cv.height);
      const cw = W / grid.cols, ch = H / grid.rows, ox = W * PAD, oy = H * PAD;
      const R = Math.min(W, H) * 0.34 * lens;
      const solid = Math.max(0, Math.min(1, (p - 0.86) / 0.14));
      img.style.opacity = String(solid);
      const mask = R > 1 ? `radial-gradient(circle ${R}px at ${mx}px ${my}px, transparent 62%, #000 100%)` : "none";
      img.style.maskImage = mask; img.style.setProperty("-webkit-mask-image", mask);
      if (solid === 1 && R <= 1) return;
      if (R > 1 && solid === 1) { ctx.fillStyle = "#0c1211"; ctx.beginPath(); ctx.arc(ox + mx, oy + my, R, 0, 6.2832); ctx.save(); ctx.clip(); ctx.fillRect(ox, oy, W, H); ctx.restore(); }
      for (let i = 0; i < n; i++) {
        const hx = ((i % grid.cols) + 0.5) * cw, hy = (Math.floor(i / grid.cols) + 0.5) * ch;
        let x = hx, y = hy, r = cw * 0.52;
        if (solid < 1) {
          let q = Math.max(0, Math.min(1, (p * 1.18 - wait[i] * 0.52) / 0.55));
          q = 1 - (1 - q) ** 3;
          if (q <= 0.002) continue;
          const away = 1 - q, bend = away * spin[i];
          const dx = sx[i] * W * 0.72 * away, dy = sy[i] * H * 0.8 * away;
          x += dx * Math.cos(bend) - dy * Math.sin(bend); y += dx * Math.sin(bend) + dy * Math.cos(bend);
          r *= 0.28 + 0.72 * q;
        }
        if (R > 1) {
          const dx = x - mx, dy = y - my, l = Math.hypot(dx, dy);
          if (l > R) { if (solid === 1) continue; }
          else {
            const t = 1 - l / R, bulge = Math.sin((Math.PI * l) / R) * R * 0.07;
            x += (dx / (l || 1)) * bulge; y += (dy / (l || 1)) * bulge;
            r *= 0.95 - 0.3 * t;
          }
        }
        ctx.fillStyle = color[i];
        ctx.beginPath(); ctx.arc(ox + x, oy + y, r, 0, 6.2832); ctx.fill();
      }
    };
    const tick = () => {
      const want = target();
      p += (want - p) * 0.13; if (Math.abs(want - p) < 0.0015) p = want;
      lens += ((over && p === 1 ? 1 : 0) - lens) * 0.14; if (lens < 0.004) lens = 0;
      const now = p * 1000 + (lens ? lens * 7 + mx * 0.013 + my * 0.017 + 5000 : 0);
      if (now !== shown) { draw(); shown = now; }
      raf = requestAnimationFrame(tick);
    };
    size();
    const sizes = new ResizeObserver(size); sizes.observe(el);
    const seen = new IntersectionObserver(([e]) => {
      if (e.isIntersecting === visible) return;
      visible = e.isIntersecting; cancelAnimationFrame(raf);
      if (visible) raf = requestAnimationFrame(tick);
    }, { rootMargin: "10% 0px" });
    seen.observe(el);
    const move = (e: PointerEvent) => { if (e.pointerType === "touch") return; const b = el.getBoundingClientRect(); mx = ((e.clientX - b.left) / b.width) * W; my = ((e.clientY - b.top) / b.height) * H; over = true; };
    const leave = () => { over = false; };
    el.addEventListener("pointermove", move); el.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(raf); sizes.disconnect(); seen.disconnect();
      el.removeEventListener("pointermove", move); el.removeEventListener("pointerleave", leave);
      img.style.opacity = ""; img.style.maskImage = "";
    };
  }, [src]);

  return (
    <div ref={frame} className={`relative ${className}`} style={{ aspectRatio: `${w}/${h}` }}>
      <canvas ref={canvas} aria-hidden="true" className="pointer-events-none absolute left-[-30%] top-[-30%] h-[160%] w-[160%] max-w-none" />
      <img ref={image} src={src} alt={alt} width={w} height={h} loading={eager ? "eager" : "lazy"} decoding="async" className="relative h-full w-full rounded-xl object-cover" />
    </div>
  );
}
