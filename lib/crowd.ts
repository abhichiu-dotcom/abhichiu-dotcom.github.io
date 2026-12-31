import { room, type Dots, type Formation } from "./formations";

/** A gap in one of the room's walls. `at` is its middle, along that wall. */
export type Door = { wall: "left" | "right" | "top" | "bottom"; at: number };
const HALF = 6.5;
/** New arrivals per second: a little more than one door can handle, so one door jams and two don't. */
const ARRIVALS = 245;
export const mainDoor: Door = { wall: "left", at: 37.5 };
const spot = (d: Door) => d.wall === "left" ? [room.x0, d.at] : d.wall === "right" ? [room.x1, d.at] : d.wall === "top" ? [d.at, room.y0] : [d.at, room.y1];
const outward = { left: [-1, 0], right: [1, 0], top: [0, -1], bottom: [0, 1] } as const;

const CELL = 2.4, COLS = 50, ROWS = 34;

/** One crowd of dots that walks from shape to shape. */
export class Crowd {
  private d: Dots;
  private x: Float32Array; private y: Float32Array;
  private vx: Float32Array; private vy: Float32Array;
  private shown: Uint8Array; private size: Float32Array;
  private wait: Float32Array;
  private pace: Float32Array;
  private f: Formation;
  private out: Int8Array;
  private rings: { x: number; y: number; age: number }[] = [];
  doors: Door[] = [mainDoor];
  private arriving = 0;
  /** How many have walked out since this scene began. */
  left = 0;
  /** How many people are dangerously packed right now. */
  packed = 0;
  private since = 0;
  private clock = 0;
  private heads = new Int32Array(COLS * ROWS);
  private next: Int32Array;
  private pointer: { x: number; y: number } | null = null;
  private box = { x: 0, y: 0, s: 1, w: 0, h: 0, dpr: 1 };

  constructor(private ctx: CanvasRenderingContext2D, n: number, first: Formation) {
    const f = () => new Float32Array(n);
    this.d = { n, hx: f(), hy: f(), tx: f(), ty: f(), c: new Uint8Array(n), r: f(), a: f(), b: f() };
    this.x = f(); this.y = f(); this.vx = f(); this.vy = f(); this.size = f(); this.wait = f(); this.pace = f();
    this.shown = new Uint8Array(n);
    this.next = new Int32Array(n);
    this.f = first;
    this.out = new Int8Array(n);
    first.build(this.d);
    first.move(this.d, 0);
    for (let i = 0; i < n; i++) {
      this.pace[i] = 0.8 + Math.random() * 0.5;
      const turn = Math.random() * 6.283, far = 8 + Math.random() * 90;
      this.x[i] = 50 + Math.cos(turn) * far; this.y[i] = 37 + Math.sin(turn) * far;
      this.shown[i] = this.d.c[i];
      this.size[i] = 0;
    }
  }

  layout(width: number, height: number, stage: { x: number; y: number; w: number; h: number }, dpr: number) {
    const s = Math.min(stage.w / 100, stage.h / 75);
    this.box = { x: stage.x + (stage.w - 100 * s) / 2, y: stage.y + (stage.h - 75 * s) / 2, s, w: width, h: height, dpr };
  }

  point(px: number | null, py = 0) {
    this.pointer = px === null ? null : { x: (px - this.box.x) / this.box.s, y: (py - this.box.y) / this.box.s };
  }

  show(f: Formation) {
    this.f = f;
    this.out.fill(0);
    this.doors = [mainDoor];
    this.left = 0;
    for (let i = 0; i < this.d.n; i++) if (this.x[i] < -100) { this.x[i] = Math.random() * 100; this.y[i] = Math.random() * 75; }
    this.since = 0;
    this.clock = 0;
    f.build(this.d);
    f.move(this.d, 0);
    for (let i = 0; i < this.d.n; i++) this.wait[i] = Math.random() * 0.35;
  }

  /** Jumps to a finished picture, for people who prefer less motion. */
  settle() {
    this.wait.fill(0);
    this.x.set(this.d.tx); this.y.set(this.d.ty); this.size.set(this.d.r); this.shown.set(this.d.c);
    this.vx.fill(0); this.vy.fill(0);
    this.since = 9;
    if (this.f.simulated) for (let k = 0; k < 420; k++) this.walk(1 / 60);
  }

  /** Turns a click into a new door if it lands on a wall. Otherwise it's a shockwave. */
  tap(px: number, py: number): "door" | "wave" {
    const x = (px - this.box.x) / this.box.s, y = (py - this.box.y) / this.box.s;
    if (this.f.simulated) {
      const { x0, y0, x1, y1 } = room;
      const inX = x > x0 - 4 && x < x1 + 4, inY = y > y0 - 4 && y < y1 + 4;
      const near = ([["left", Math.abs(x - x0), inY], ["right", Math.abs(x - x1), inY], ["top", Math.abs(y - y0), inX], ["bottom", Math.abs(y - y1), inX]] as const)
        .filter((w) => w[2] && w[1] < 4.5).sort((a, b) => a[1] - b[1])[0];
      if (near) { this.open(near[0], near[0] === "left" || near[0] === "right" ? y : x); return "door"; }
    }
    this.rings.push({ x, y, age: 0 });
    for (let i = 0; i < this.d.n; i++) {
      const dx = this.x[i] - x, dy = this.y[i] - y, l = Math.hypot(dx, dy) || 1;
      if (l > 42) continue;
      const kick = (1 - l / 42) * 62;
      this.vx[i] += (dx / l) * kick; this.vy[i] += (dy / l) * kick;
    }
    return "wave";
  }

  open(wall: Door["wall"], at: number) {
    const side = wall === "left" || wall === "right";
    const lo = (side ? room.y0 : room.x0) + HALF + 1, hi = (side ? room.y1 : room.x1) - HALF - 1;
    at = Math.max(lo, Math.min(hi, at));
    for (let i = 0; i < this.d.n; i++) if (this.out[i] > 0) this.out[i] = 1;
    this.doors = [...this.doors.filter((d) => d.wall !== wall || Math.abs(d.at - at) > HALF * 2 + 1), { wall, at }].slice(-5);
  }

  /** The page moved: let the dots lag behind it a little. */
  sway(pixels: number) {
    const k = Math.max(-34, Math.min(34, (pixels / this.box.s) * 1.5));
    for (let i = 0; i < this.d.n; i++) this.vy[i] += k * (this.pace[i] - 0.72);
  }

  step(dt: number) {
    this.rings = this.rings.filter((r) => (r.age += dt) < 0.8);
    this.since += dt;
    this.clock += dt;
    const f = this.f;
    if (f.simulated && this.since > 1) this.walk(dt);
    else this.gather(dt, f.simulated ? 0 : this.clock);
  }

  private gather(dt: number, t: number) {
    const { d, x, y, vx, vy } = this;
    this.f.move(d, t);
    const damp = Math.exp(-7.5 * dt), p = this.pointer;
    for (let i = 0; i < d.n; i++) {
      if (this.since < this.wait[i]) continue;
      // a dot that leaves one side starts again on the other, without crossing the picture
      if (this.since > 2 && Math.abs(d.tx[i] - x[i]) > 70) { x[i] = d.tx[i]; y[i] = d.ty[i]; vx[i] = vy[i] = 0; this.size[i] = 0; }
      const k = 46 * this.pace[i];
      vx[i] = (vx[i] + (d.tx[i] - x[i]) * k * dt) * damp;
      vy[i] = (vy[i] + (d.ty[i] - y[i]) * k * dt) * damp;
      if (p) this.shy(i, p, 260, dt);
      x[i] += vx[i] * dt * 2; y[i] += vy[i] * dt * 2;
      this.shown[i] = d.c[i];
      this.size[i] += (d.r[i] - this.size[i]) * Math.min(1, dt * 6);
    }
  }

  private shy(i: number, p: { x: number; y: number }, force: number, dt: number) {
    const dx = this.x[i] - p.x, dy = this.y[i] - p.y, q = dx * dx + dy * dy;
    if (q > 100 || q === 0) return;
    const dist = Math.sqrt(q), push = (1 - dist / 10) * force * dt;
    this.vx[i] += (dx / dist) * push; this.vy[i] += (dy / dist) * push;
  }

  /** People head for the nearest door, avoid each other, and change color as they get packed. */
  private walk(dt: number) {
    const { d, x, y, vx, vy, heads, next, out, doors } = this;
    const { x0, y0, x1, y1, bar } = room;
    heads.fill(-1);
    const cell = (i: number) => {
      const cx = Math.max(0, Math.min(COLS - 1, ((x[i] + 10) / CELL) | 0));
      const cy = Math.max(0, Math.min(ROWS - 1, ((y[i] + 6) / CELL) | 0));
      return cy * COLS + cx;
    };
    for (let i = 0; i < d.n; i++) { if (out[i] < 0) continue; const c = cell(i); next[i] = heads[c]; heads[c] = i; }
    this.arriving = Math.min(30, this.arriving + ARRIVALS * (d.n / 1350) * dt);
    const ease = 1 - Math.exp(-9 * dt);
    let packed = 0;
    // the pointer never blocks a doorway
    const hand = this.pointer, free = hand && doors.some((o) => { const [ox, oy] = spot(o); return Math.hypot(ox - hand.x, oy - hand.y) < 20; }) ? null : hand;
    for (let i = 0; i < d.n; i++) {
      if (out[i] < 0) { // waiting outside for a turn to come in, away from the doors
        this.size[i] = 0; x[i] = -900;
        if (this.arriving < 1) continue;
        this.arriving--; out[i] = 0; vx[i] = vy[i] = 0;
        for (let k = 0; k < 8; k++) {
          x[i] = x0 + 3 + Math.random() * (x1 - x0 - 6); y[i] = y0 + 3 + Math.random() * (y1 - y0 - 6);
          if (doors.every((o) => { const [ox, oy] = spot(o); return Math.hypot(ox - x[i], oy - y[i]) > 20; })) break;
        }
      }
      let door = doors[0], best = Infinity;
      if (out[i]) door = doors[out[i] - 1] ?? doors[0];
      else for (const o of doors) { const [ox, oy] = spot(o), q = (ox - x[i]) ** 2 + (oy - y[i]) ** 2; if (q < best) { best = q; door = o; } }
      const [px, py] = spot(door), [nx, ny] = outward[door.wall];
      const along = nx ? y[i] : x[i], inside = Math.max(door.at - HALF + 2, Math.min(door.at + HALF - 2, along));
      const past = nx ? (x[i] - px) * nx : (y[i] - py) * ny;
      let gx: number, gy: number;
      if (out[i]) { const fan = (along - door.at) * 0.09; gx = nx || fan; gy = ny || fan; }
      else if (nx) { gx = px + nx - x[i]; gy = inside - y[i]; }
      else { gx = inside - x[i]; gy = py + ny - y[i]; }
      const g = Math.hypot(gx, gy) || 1;
      gx /= g; gy /= g;
      if (!out[i]) { // go around the bar instead of into it
        const midX = (bar.x0 + bar.x1) / 2, midY = (bar.y0 + bar.y1) / 2;
        const ahead = Math.abs(gx) > Math.abs(gy);
        if (ahead && Math.abs(y[i] - midY) < 5.5 && (midX - x[i]) * Math.sign(gx) > 0 && Math.abs(x[i] - midX) < 19) gy += y[i] < midY ? -0.9 : 0.9;
        if (!ahead && Math.abs(x[i] - midX) < 7.5 && (midY - y[i]) * Math.sign(gy) > 0 && Math.abs(y[i] - midY) < 17) gx += x[i] < midX ? -0.9 : 0.9;
      }
      let sx = 0, sy = 0, near = 0;
      const c = cell(i), cx = c % COLS, cy = (c / COLS) | 0;
      for (let yy = Math.max(0, cy - 1); yy <= Math.min(ROWS - 1, cy + 1); yy++)
        for (let xx = Math.max(0, cx - 1); xx <= Math.min(COLS - 1, cx + 1); xx++)
          for (let j = heads[yy * COLS + xx]; j >= 0; j = next[j]) {
            if (j === i) continue;
            const dx = x[i] - x[j], dy = y[i] - y[j], q = dx * dx + dy * dy;
            if (q > 5.76) continue;
            near++;
            if (q < 2.4 && q > 1e-5) { const l = Math.sqrt(q), w = (1.55 - l) * 21; sx += (dx / l) * w; sy += (dy / l) * w; }
          }
      const speed = 13 * this.pace[i];
      vx[i] += (gx * speed + sx - vx[i]) * ease;
      vy[i] += (gy * speed + sy - vy[i]) * ease;
      if (free) this.shy(i, free, 420, dt);
      const v = Math.hypot(vx[i], vy[i]);
      if (v > 46) { vx[i] *= 46 / v; vy[i] *= 46 / v; }
      x[i] += vx[i] * dt; y[i] += vy[i] * dt;

      if (!out[i]) {
        for (let k = 0; k < doors.length; k++) {
          const o = doors[k], [ox, oy] = spot(o), [ux, uy] = outward[o.wall];
          const beyond = ux ? (x[i] - ox) * ux : (y[i] - oy) * uy, side = Math.abs((ux ? y[i] : x[i]) - o.at);
          if (beyond > -0.9 && side < HALF - 0.4) { if (beyond > 0) out[i] = k + 1; near += 100; break; }
        }
        if (near < 100) {
          x[i] = Math.max(x0 + 0.9, Math.min(x1 - 0.9, x[i]));
          y[i] = Math.max(y0 + 0.9, Math.min(y1 - 0.9, y[i]));
        } else near -= 100;
        if (x[i] > bar.x0 - 0.8 && x[i] < bar.x1 + 0.8 && y[i] > bar.y0 - 0.8 && y[i] < bar.y1 + 0.8) {
          const l = x[i] - bar.x0 + 0.8, r = bar.x1 + 0.8 - x[i], u = y[i] - bar.y0 + 0.8, b = bar.y1 + 0.8 - y[i];
          const m = Math.min(l, r, u, b);
          if (m === l) x[i] = bar.x0 - 0.8; else if (m === r) x[i] = bar.x1 + 0.8; else if (m === u) y[i] = bar.y0 - 0.8; else y[i] = bar.y1 + 0.8;
        }
      }
      if (out[i] > 0 && past > 13) { out[i] = -1; this.left++; }
      const want = out[i] && past > 4 ? 0 : 0.5;
      this.size[i] += (want - this.size[i]) * Math.min(1, dt * 3.5);
      const heat = out[i] ? 0 : near < 5 ? 0 : near < 8 ? 1 : near < 10 ? 2 : near < 12 ? 3 : 4;
      if (heat === 4) packed++;
      this.shown[i] = heat;
    }
    this.packed = packed;
  }

  private walls(ctx: CanvasRenderingContext2D) {
    const { x0, y0, x1, y1, bar } = room;
    ctx.beginPath();
    for (const wall of ["left", "right", "top", "bottom"] as const) {
      const side = wall === "left" || wall === "right";
      const at = wall === "left" ? x0 : wall === "right" ? x1 : wall === "top" ? y0 : y1;
      let from = side ? y0 : x0;
      const end = side ? y1 : x1;
      const line = (a: number, b: number) => { if (b <= a) return; if (side) { ctx.moveTo(at, a); ctx.lineTo(at, b); } else { ctx.moveTo(a, at); ctx.lineTo(b, at); } };
      for (const o of this.doors.filter((q) => q.wall === wall).sort((a, b) => a.at - b.at)) { line(from, o.at - HALF); from = o.at + HALF; }
      line(from, end);
    }
    ctx.rect(bar.x0, bar.y0, bar.x1 - bar.x0, bar.y1 - bar.y0);
    ctx.stroke();
  }

  draw() {
    const { ctx, box } = this;
    const f = this.f;
    ctx.setTransform(box.dpr, 0, 0, box.dpr, 0, 0);
    ctx.clearRect(0, 0, box.w, box.h);
    ctx.setTransform(box.dpr * box.s, 0, 0, box.dpr * box.s, box.dpr * box.x, box.dpr * box.y);
    if (f.backdrop || f.simulated) {
      ctx.globalAlpha = Math.min(1, this.since * 1.2) * 0.34;
      ctx.strokeStyle = "#f1f5f1";
      ctx.lineWidth = 1.4 / box.s;
      if (f.simulated) { ctx.globalAlpha *= 1.7; ctx.lineWidth = 2 / box.s; this.walls(ctx); } else f.backdrop!(ctx, this.clock);
      ctx.globalAlpha = 1;
    }
    for (const r of this.rings) {
      ctx.globalAlpha = (1 - r.age / 0.8) * 0.5; ctx.strokeStyle = "#f1f5f1"; ctx.lineWidth = 1.5 / box.s;
      ctx.beginPath(); ctx.arc(r.x, r.y, 4 + r.age * 52, 0, 6.2832); ctx.stroke(); ctx.globalAlpha = 1;
    }
    f.palette.forEach((color, c) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      for (let i = 0; i < this.d.n; i++) {
        if (this.shown[i] !== c && !(c === 0 && this.shown[i] >= f.palette.length)) continue;
        const r = this.size[i];
        if (r < 0.05) continue;
        ctx.moveTo(this.x[i] + r, this.y[i]);
        ctx.arc(this.x[i], this.y[i], r, 0, 6.2832);
      }
      ctx.fill();
    });
  }
}
