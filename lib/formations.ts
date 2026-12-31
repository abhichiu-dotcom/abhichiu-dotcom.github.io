/**
 * Shapes the crowd can take. Everything is drawn in a box 100 wide and 75 tall,
 * which the canvas scales to fit. `build` sets each dot's home once, and `move`
 * nudges it every frame.
 */

export type FormationId =
  | "crowd" | "columns" | "text" | "daynight" | "takes" | "mars" | "boli" | "riders" | "hello" | "scatter";

export type Dots = {
  n: number;
  /** home position */ hx: Float32Array; hy: Float32Array;
  /** target this frame */ tx: Float32Array; ty: Float32Array;
  /** color index into the palette */ c: Uint8Array;
  /** radius */ r: Float32Array;
  /** spare values each shape uses as it likes */ a: Float32Array; b: Float32Array;
};

export type Formation = {
  palette: string[];
  /** The crowd is a live simulation. The rest are shapes the dots are pulled towards. */
  simulated?: boolean;
  build: (d: Dots) => void;
  move: (d: Dots, t: number) => void;
  /** Lines drawn behind the dots, such as walls. */
  backdrop?: (ctx: CanvasRenderingContext2D, t: number) => void;
};

function random(seed: number) {
  let s = seed;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let x = Math.imul(s ^ (s >>> 15), 1 | s);
    x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}

const still = (d: Dots) => { d.tx.set(d.hx); d.ty.set(d.hy); };

/** Shares dots between vertical bars so taller bars get more. */
function fillBars(d: Dots, from: number, count: number, bars: { x: number; h: number; c: number; k: number }[], mid: number, tall: number) {
  const total = bars.reduce((s, b) => s + b.h, 0);
  const peak = Math.max(...bars.map((b) => b.h));
  const gap = tall / ((peak / total) * count);
  let i = from;
  bars.forEach((bar, j) => {
    const left = from + count - i;
    const m = j === bars.length - 1 ? left : Math.min(left, Math.round((bar.h / total) * count));
    for (let k = 0; k < m; k++, i++) {
      d.hx[i] = bar.x;
      d.hy[i] = mid + (k - (m - 1) / 2) * gap;
      d.a[i] = bar.k;
      d.b[i] = mid;
      d.c[i] = bar.c;
      d.r[i] = 0.48;
    }
  });
}

/* Room for the crowd simulation, also used by lib/crowd.ts */
export const room = { x0: 12, y0: 6, x1: 97, y1: 69, bar: { x0: 50, y0: 41, x1: 61, y1: 48 } };

const crowd: Formation = {
  palette: ["#5b9c94", "#8fc7a4", "#e8c65a", "#f08a3c", "#ee4b3a"],
  simulated: true,
  build(d) {
    const rnd = random(4);
    for (let i = 0; i < d.n; i++) {
      d.hx[i] = 26 + rnd() * 69;
      d.hy[i] = 9 + rnd() * 57;
      d.c[i] = 0;
      d.r[i] = 0.5;
    }
  },
  move: still,
};

const columns: Formation = {
  palette: ["#82b1ff", "#a58bff", "#4fd0c3", "#f2b65a"],
  build(d) {
    const shapes: ((u: number) => number)[] = [
      (u) => Math.exp(-(((u - 0.5) / 0.2) ** 2)),
      (u) => Math.exp(-u * 2.6),
      (u) => 0.55 + 0.1 * Math.sin(u * 9),
      (u) => Math.exp(-(((u - 0.25) / 0.13) ** 2)) + 0.6 * Math.exp(-(((u - 0.78) / 0.12) ** 2)),
      (u) => 0.15 + 0.85 * u * u,
      (u) => Math.exp(-(((u - 0.38) / 0.2) ** 2)),
      (u) => (u < 0.34 ? 0.9 : u < 0.67 ? 0.45 : 0.7),
    ];
    const hues = [1, 2, 0, 0, 2, 0, 3];
    const bars: { x: number; h: number; c: number; k: number }[] = [];
    shapes.forEach((f, s) => {
      for (let j = 0; j < 7; j++) bars.push({ x: 5 + s * 13.2 + j * 1.75, h: 0.06 + f(j / 6), c: hues[s], k: s });
    });
    fillBars(d, 0, d.n, bars, 37, 58);
  },
  move(d, t) {
    for (let i = 0; i < d.n; i++) {
      d.tx[i] = d.hx[i];
      d.ty[i] = d.b[i] + (d.hy[i] - d.b[i]) * (0.94 + 0.09 * Math.sin(t * 1.3 + d.a[i] * 1.1 + d.hx[i] * 0.09));
    }
  },
};

const text: Formation = {
  palette: ["#cfcbb0", "#f4d95c", "#ff6a5c"],
  build(d) {
    const rnd = random(11);
    const lines = 19, gap = 3.5;
    const slots: { x: number; y: number; line: number }[] = [];
    for (let l = 0; l < lines; l++) {
      if (l === 5 || l === 12) continue;
      const end = l === 4 || l === 11 || l === 18 ? 46 : 84 + rnd() * 6;
      let x = 10;
      while (x < end) {
        const word = 3 + rnd() * 8;
        for (let u = 0; u < word && x + u < end + 2; u += 0.5) slots.push({ x: x + u, y: 6 + l * gap, line: l });
        x += word + 1.8;
      }
    }
    for (let i = 0; i < d.n; i++) {
      const s = slots[Math.floor((i / d.n) * slots.length)];
      d.hx[i] = s.x; d.hy[i] = s.y; d.a[i] = s.line;
      d.c[i] = s.line === 7 || (s.line === 8 && s.x < 52) || (s.line === 15 && s.x > 30) ? 1 : s.line === 9 && s.x > 24 || s.line === 10 && s.x < 70 ? 2 : 0;
      d.r[i] = d.c[i] ? 0.62 : 0.42;
    }
  },
  move(d, t) {
    const scan = ((t * 3.2) % 26) - 3;
    for (let i = 0; i < d.n; i++) {
      const near = Math.exp(-((d.a[i] - scan) ** 2));
      d.tx[i] = d.hx[i] + near * 0.9;
      d.ty[i] = d.hy[i];
    }
  },
};

const daynight: Formation = {
  palette: ["#ffb42e", "#a08bff"],
  build(d) {
    for (let i = 0; i < d.n; i++) {
      const rad = 32 * Math.sqrt((i + 0.5) / d.n), th = i * 2.399963;
      d.hx[i] = 52 + rad * Math.cos(th);
      d.hy[i] = 37.5 + rad * Math.sin(th);
      d.r[i] = 0.55;
    }
    const order = Array.from({ length: d.n }, (_, i) => i).sort((p, q) => d.hx[p] - d.hx[q]);
    order.forEach((i, rank) => { d.a[i] = rank / d.n; });
  },
  move(d, t) {
    // Night's share swings between how often you open the app and how long you stay.
    const s = Math.max(0, Math.min(1, 0.5 - 1.3 * Math.cos(t * 0.75)));
    const night = 0.2 + 0.47 * s * s * (3 - 2 * s);
    for (let i = 0; i < d.n; i++) {
      const isNight = d.a[i] > 1 - night;
      d.c[i] = isNight ? 1 : 0;
      const push = isNight ? 1.6 : -1.6;
      d.tx[i] = d.hx[i] + push;
      d.ty[i] = d.hy[i] + Math.sin(t * 1.4 + d.hx[i] * 0.16) * 0.5;
    }
  },
};

/* Phrase start and end for each take, as x positions. */
const takeA = [[4, 14], [18, 32], [36, 46], [50, 64]];
const takeB = [[4, 20], [26, 48], [54, 70], [76, 97]];

const takes: Formation = {
  palette: ["#7ba7ff", "#ff9a52"],
  build(d) {
    const rnd = random(21);
    const env = (u: number, k: number) => (0.25 + 0.75 * Math.sin(Math.PI * u) ** 0.8) * (0.45 + 0.55 * Math.abs(Math.sin(u * 7 + k * 2.1))) * (0.8 + rnd() * 0.3);
    const make = (phrases: number[][], c: number) => {
      const bars: { x: number; h: number; c: number; k: number }[] = [];
      phrases.forEach(([s, e], k) => { for (let x = s; x <= e; x += 1.35) bars.push({ x, h: env((x - s) / (e - s), k), c, k }); });
      return bars;
    };
    const first = Math.round(d.n * 0.42);
    fillBars(d, 0, first, make(takeA, 0), 18, 25);
    fillBars(d, first, d.n - first, make(takeB, 1), 56, 25);
  },
  move(d, t) {
    const head = ((t * 0.16) % 1.25) * 100;
    for (let i = 0; i < d.n; i++) {
      const at = d.c[i] === 0 ? d.hx[i] / 0.66 : d.hx[i];
      const loud = 0.86 + 0.42 * Math.exp(-(((at - head) / 7) ** 2));
      d.tx[i] = d.hx[i];
      d.ty[i] = d.b[i] + (d.hy[i] - d.b[i]) * loud;
    }
  },
  backdrop(ctx) {
    ctx.beginPath();
    takeA.forEach(([s, e], k) => {
      const [s2, e2] = takeB[k];
      ctx.moveTo(s, 32); ctx.bezierCurveTo(s, 37, s2, 37, s2, 42);
      ctx.moveTo(e, 32); ctx.bezierCurveTo(e, 37, e2, 37, e2, 42);
    });
    ctx.stroke();
  },
};

const mars: Formation = {
  palette: ["#7d2f24", "#e2603f", "#ff9c6e", "#ffe0c8"],
  build(d) {
    const rnd = random(8);
    const globe = Math.floor(d.n * 0.74);
    for (let i = 0; i < d.n; i++) {
      if (i < globe) {
        const y = 1 - (2 * (i + 0.5)) / globe;
        d.a[i] = i * 2.399963;
        d.b[i] = y;
        const land = Math.sin(y * 5 + 1) + Math.sin(d.a[i] * 2 + y * 3) + Math.sin(d.a[i] * 3 - y * 7);
        d.hx[i] = y < -0.88 ? 3 : land > 0.7 ? 1 : 2;
      } else {
        d.a[i] = rnd() * 110;
        d.b[i] = (rnd() + rnd() + rnd()) / 1.5 - 1;
        d.hx[i] = 10 + rnd() * 14;
      }
    }
  },
  move(d, t) {
    const globe = Math.floor(d.n * 0.74), R = 29;
    for (let i = 0; i < d.n; i++) {
      if (i < globe) {
        const y = d.b[i], q = Math.sqrt(1 - y * y), th = d.a[i] + t * 0.22;
        const z = q * Math.sin(th);
        const x = q * Math.cos(th);
        d.tx[i] = 54 + R * (x * 0.96 - y * 0.28);
        d.ty[i] = 37.5 + R * (y * 0.96 + x * 0.28);
        d.c[i] = z < 0 ? 0 : d.hx[i];
        d.r[i] = z < 0 ? 0.22 : 0.36 + 0.34 * z;
      } else {
        const x = ((d.a[i] + t * d.hx[i]) % 110) - 4;
        d.tx[i] = x;
        d.ty[i] = 42 + d.b[i] * 17 - (x - 50) * 0.22 + Math.sin(x * 0.12 + d.a[i]) * 2.4;
        d.c[i] = 2;
        d.r[i] = 0.44 * Math.min(1, Math.max(0, Math.min(x - 2, 104 - x) / 14));
      }
    }
  },
};

/* Vitrane: a small match that really plays. Riders steer for open ground and break when they touch a wall. */
const arena = [[20, 3], [84, 3], [98, 17], [98, 58], [84, 72], [20, 72], [6, 58], [6, 17]];
const inArena = (x: number, y: number, m: number) => x > 6 + m && x < 98 - m && y > 3 + m && y < 72 - m && Math.abs(x - 52) + Math.abs(y - 37.5) < 66.5 - m * 1.4;
type Rider = { x: number; y: number; dir: number; turn: number; path: number[][]; dead: number; think: number };

const riders: Formation = (() => {
  const TEAM = 4, GAP = 0.72, SPEED = 17, CELL = 1.5, COLS = 70, ROWS = 52, STEP = 1 / 60;
  let list: Rider[] = [], clock = 0, rnd = random(1);
  const grid = new Uint8Array(COLS * ROWS);
  const starts = [[18, 20, 0.5], [86, 55, 3.6], [84, 18, 2.4], [20, 56, -0.6]];
  const taken = (x: number, y: number) => grid[((y / CELL) | 0) * COLS + ((x / CELL) | 0)] > 0;
  const open = (x: number, y: number, dir: number, far: number) => {
    for (let s = 2.4; s < far; s += 1) if (!inArena(x + Math.cos(dir) * s, y + Math.sin(dir) * s, 1.5) || taken(x + Math.cos(dir) * s, y + Math.sin(dir) * s)) return s;
    return far;
  };
  const place = (r: Rider) => {
    let best = -1, spot = starts[0];
    for (let k = 0; k < 14; k++) {
      const x = 14 + rnd() * 76, y = 10 + rnd() * 55, dir = Math.atan2(37.5 - y, 52 - x) + rnd() - 0.5;
      if (!inArena(x, y, 6)) continue;
      const score = open(x, y, dir, 30) + Math.min(...list.map((o) => o === r || o.dead ? 30 : Math.hypot(o.x - x, o.y - y)));
      if (score > best) { best = score; spot = [x, y, dir]; }
    }
    [r.x, r.y, r.dir] = spot; r.turn = 0; r.path = [[r.x, r.y, r.dir]]; r.dead = 0;
  };
  const tick = (long: number) => {
    grid.fill(0);
    // the newest bit of each wall doesn't count, or riders would crash into themselves
    for (const r of list) if (!r.dead) for (let k = 5; k < r.path.length; k++) grid[((r.path[k][1] / CELL) | 0) * COLS + ((r.path[k][0] / CELL) | 0)] = 1;
    for (const r of list) {
      if (r.dead) { r.dead += STEP; if (r.dead > 1.7) place(r); continue; }
      r.think -= STEP;
      if (r.think <= 0) {
        r.think = 0.09 + rnd() * 0.07;
        let best = -1, want = 0;
        for (let k = -4; k <= 4; k++) {
          const score = open(r.x, r.y, r.dir + k * 0.34, 26) - Math.abs(k) * 0.7 + rnd() * 5;
          if (score > best) { best = score; want = k / 4; }
        }
        r.turn = want * 2.7;
      }
      r.dir += r.turn * STEP;
      r.x += Math.cos(r.dir) * SPEED * STEP; r.y += Math.sin(r.dir) * SPEED * STEP;
      const [px, py] = r.path[0];
      if (Math.hypot(r.x - px, r.y - py) >= GAP) { r.path.unshift([r.x, r.y, r.dir]); if (r.path.length > long) r.path.pop(); }
      const nx = r.x + Math.cos(r.dir), ny = r.y + Math.sin(r.dir);
      const beside = list.some((o) => o !== r && !o.dead && o.path.slice(0, 6).some(([x, y]) => Math.hypot(x - nx, y - ny) < 1.5));
      if (!inArena(r.x, r.y, 0.8) || taken(nx, ny) || beside) r.dead = STEP;
    }
  };
  const each = (d: Dots) => Math.floor(d.n / TEAM);
  return {
    palette: ["#d3f26a", "#ff6f9f", "#6fd4ff", "#ffb35c", "#ffffff"],
    build(d) {
      rnd = random(16); clock = 0;
      list = starts.map(([x, y, dir]) => ({ x, y, dir, turn: 0, path: [[x, y, dir]], dead: 0, think: 0 }));
      for (let i = 0; i < d.n; i++) { d.a[i] = rnd() * 6.283; d.b[i] = 4 + rnd() * 13; }
      // start mid-match, so there is already glass to look at
      for (let k = 0; k < 330; k++) tick(each(d) / 2);
    },
    move(d, t) {
      for (let k = 0; clock + STEP <= t; k++) { clock += STEP; if (k < 6) tick(each(d) / 2); }
      const m = each(d), BIKE = 12;
      for (let i = 0; i < d.n; i++) {
        const w = i % TEAM, k = Math.min(m - 1, Math.floor(i / TEAM)), r = list[w];
        if (k < BIKE && !r.dead) {
          const back = 1.6 - (k >> 1) * 0.62, side = (k % 2 ? 1 : -1) * 0.34, c = Math.cos(r.dir), s = Math.sin(r.dir);
          d.tx[i] = r.x + c * back - s * side; d.ty[i] = r.y + s * back + c * side;
          d.c[i] = 4; d.r[i] = 0.62;
          continue;
        }
        const row = (k - BIKE) >> 1, last = r.path.length - 1, at = r.path[Math.max(0, Math.min(last, row))];
        const side = (k % 2 ? 1 : -1) * 0.42;
        const burst = r.dead ? 1 - Math.exp(-r.dead * 3.2) : 0;
        d.tx[i] = at[0] - Math.sin(at[2]) * side + Math.cos(d.a[i]) * d.b[i] * burst;
        d.ty[i] = at[1] + Math.cos(at[2]) * side + Math.sin(d.a[i]) * d.b[i] * burst;
        d.c[i] = w;
        d.r[i] = r.dead ? 0.5 * Math.max(0, 1 - r.dead / 1.5) : row > last ? 0 : 0.42;
      }
    },
    backdrop(ctx) {
      ctx.beginPath();
      arena.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
      ctx.closePath();
      ctx.stroke();
    },
  };
})();

/** Draws something off-screen and stands the dots inside the ink. */
function inked(palette: string[], paint: (g: CanvasRenderingContext2D, W: number, H: number) => void): Formation {
  return {
    palette,
    build(d) {
      const W = 400, H = 300;
      const cv = document.createElement("canvas");
      cv.width = W; cv.height = H;
      const g = cv.getContext("2d", { willReadFrequently: true })!;
      paint(g, W, H);
      const px = g.getImageData(0, 0, W, H).data;
      let ink = 0;
      for (let p = 3; p < px.length; p += 4) if (px[p] > 128) ink++;
      const step = Math.max(2, Math.sqrt(ink / d.n) * 1.07);
      const spots: number[][] = [];
      let row = 0;
      for (let y = 0; y < H; y += step * 0.9, row++)
        for (let x = (row % 2) * step * 0.5; x < W; x += step)
          if (px[(Math.floor(y) * W + Math.floor(x)) * 4 + 3] > 128) spots.push([x / 4, y / 4]);
      const rnd = random(5);
      const xs = spots.map((q) => q[0] + q[1] * 0.6), lo = Math.min(...xs), hi = Math.max(...xs) + 0.01;
      for (let i = 0; i < d.n; i++) {
        const q = spots.length >= d.n ? spots[Math.floor((i * spots.length) / d.n)] : i < spots.length ? spots[i] : spots[Math.floor(rnd() * spots.length)] ?? [50, 37];
        d.hx[i] = q[0]; d.hy[i] = q[1];
        d.c[i] = Math.floor(((q[0] + q[1] * 0.6 - lo) / (hi - lo)) * palette.length);
        d.r[i] = Math.min(0.6, (step / 4) * 0.38);
      }
    },
    move(d, t) {
      for (let i = 0; i < d.n; i++) {
        d.tx[i] = d.hx[i] + Math.sin(t * 1.1 + d.hy[i] * 0.2) * 0.35;
        d.ty[i] = d.hy[i] + Math.sin(t * 1.5 + d.hx[i] * 0.11) * 0.7;
      }
    },
  };
}

export function letters(word: string, font: string, palette: string[], size: number) {
  return inked(palette, (g, W, H) => {
    g.font = font.replace("SIZE", `${size}px`);
    const fit = Math.min(1, (W * 0.94) / g.measureText(word).width);
    g.font = font.replace("SIZE", `${size * fit}px`);
    const m = g.measureText(word);
    g.fillText(word, (W - m.width) / 2, H / 2 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2);
  });
}

/** A logo from its icon path, or the name in letters if there isn't one. */
export function logo(name: string, path: string | undefined, palette: string[]): Formation {
  if (!path) return letters(name, '800 SIZE "Mona Sans Variable", sans-serif', palette, 150);
  return inked(palette, (g) => { g.translate(65, 15); g.scale(11.25, 11.25); g.fill(new Path2D(path)); });
}

const scatter: Formation = {
  palette: ["#9fb4ad", "#dfe8e3"],
  build(d) {
    const rnd = random(3);
    for (let i = 0; i < d.n; i++) { d.hx[i] = rnd() * 100; d.hy[i] = rnd() * 75; d.c[i] = i % 2; d.r[i] = 0.45; }
  },
  move(d, t) {
    for (let i = 0; i < d.n; i++) { d.tx[i] = d.hx[i] + Math.sin(t * 0.6 + d.hy[i]) * 1.6; d.ty[i] = d.hy[i] + Math.cos(t * 0.5 + d.hx[i]) * 1.6; }
  },
};

export const formations: Record<FormationId, Formation> = {
  crowd, columns, text, daynight, takes, mars, riders, scatter,
  boli: letters("बोली", '700 SIZE "Anek Devanagari Variable", "Noto Sans Devanagari", sans-serif', ["#ff94d2", "#ffb3a0", "#ffd27a"], 210),
  hello: letters("hello", '800 SIZE "Mona Sans Variable", sans-serif', ["#5fe0c0", "#82b1ff", "#b3a4ff", "#ff94d2", "#ff8f78", "#ffa15c", "#f4d95c"], 180),
};
