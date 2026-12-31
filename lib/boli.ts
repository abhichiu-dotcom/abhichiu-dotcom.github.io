/**
 * BOLI for the browser: a TypeScript port of Abhishek's Haskell parser and interpreter.
 * It follows the original rule by rule, including its error messages and lazy evaluation,
 * and is checked against it with random programs.
 */

type Expr =
  | { t: "num"; n: bigint } | { t: "bool"; b: boolean } | { t: "nil" }
  | { t: "op"; op: "+" | "*" | "//" | "%" | "==" | "<"; a: Expr; b: Expr }
  | { t: "if"; c: Expr; y: Expr; n: Expr }
  | { t: "var"; name: string } | { t: "let"; name: string; v: Expr; body: Expr }
  | { t: "call"; name: string; args: Expr[] }
  | { t: "cons"; h: Expr; r: Expr } | { t: "first" | "rest" | "isnil"; e: Expr }
  | { t: "loop"; names: string[]; init: Expr[]; body: Expr } | { t: "recur"; args: Expr[] };

type Value = { t: "num"; n: bigint } | { t: "bool"; b: boolean } | { t: "nil" } | { t: "pair"; h: Lazy; r: Lazy } | { t: "recur"; next: Lazy[] };
type Env = { name: string; v: Lazy; up: Env } | null;
type Defs = Map<string, { params: string[]; body: Expr }>;

export class BoliError extends Error {}
const fail = (m: string): never => { throw new BoliError(m); };

/** A value worked out only when something needs it, like in Haskell. */
class Lazy {
  private v?: Value;
  private e?: unknown;
  constructor(private make: (() => Value) | null) {}
  get(): Value {
    if (this.make) {
      const m = this.make;
      try { this.v = m(); } catch (e) { this.e = e; }
      this.make = null;
    }
    if (this.e) throw this.e;
    return this.v!;
  }
}

const TRUE: Expr = { t: "bool", b: true }, FALSE: Expr = { t: "bool", b: false }, MINUS: Expr = { t: "num", n: BigInt(-1) };

/** Every reserved word and what it means. */
export const words: Record<string, string> = {
  kaam: "function", agar: "if", toh: "then", nahi_toh: "else", khatam: "end", maanlo: "let", mein: "in",
  ghumao: "loop", dobara: "again", chuno: "choose", warna: "otherwise", sahi: "true", galat: "false",
  aur: "and", ya: "or", nahi: "not", khali: "empty list", jodo: "join", pehla: "first", baaki: "rest", khaliHai: "is empty",
};

/* ---------- parser: each rule returns null if it doesn't match, and gives back what it read ---------- */

class Parser {
  i = 0;
  constructor(private s: string) {}
  private space() { while (this.i < this.s.length && /\s/.test(this.s[this.i])) this.i++; }
  private sym(x: string) {
    const at = this.i;
    this.space();
    if (!this.s.startsWith(x, this.i)) { this.i = at; return false; }
    this.i += x.length;
    this.space();
    return true;
  }
  /** Runs a rule. If it fails, puts the position back. */
  private attempt<T>(f: () => T | null): T | null { const at = this.i, r = f(); if (r === null) this.i = at; return r; }
  private name() {
    return this.attempt(() => {
      this.space();
      const m = /^\p{L}[\p{L}\p{N}_]*/u.exec(this.s.slice(this.i, this.i + 200));
      if (!m) return null;
      this.i += m[0].length;
      this.space();
      return m[0] in words ? null : m[0];
    });
  }
  private list<T>(item: () => T | null): T[] {
    const first = this.attempt(item);
    if (first === null) return [];
    const out = [first];
    for (;;) {
      const x = this.attempt(() => (this.sym(",") ? item() : null));
      if (x === null) return out;
      out.push(x);
    }
  }
  private wrap<T>(open: string, inner: () => T | null, close: string): T | null {
    return this.attempt(() => { if (!this.sym(open)) return null; const x = inner(); return x !== null && this.sym(close) ? x : null; });
  }

  program(): [Defs, Expr] | null {
    const defs: Defs = new Map();
    for (;;) {
      const d = this.attempt(() => {
        if (!this.sym("kaam")) return null;
        const name = this.name();
        if (name === null) return null;
        const params = this.wrap("(", () => this.list(() => this.name()), ")");
        if (!params) return null;
        const body = this.wrap("{", () => this.expr(), "}");
        return body && { name, params, body };
      });
      if (!d) break;
      if (!defs.has(d.name)) defs.set(d.name, d); // the first definition wins
    }
    const e = this.expr();
    return e && [defs, e];
  }

  private expr(): Expr | null {
    return this.attempt(() => this.pIf()) ?? this.attempt(() => this.pLet()) ?? this.attempt(() => this.pLoop()) ?? this.attempt(() => this.pChoice()) ?? this.attempt(() => this.pOr());
  }
  private pIf(): Expr | null {
    if (!this.sym("agar")) return null;
    const c = this.expr(); if (!c || !this.sym("toh")) return null;
    const y = this.expr(); if (!y || !this.sym("nahi_toh")) return null;
    const n = this.expr(); if (!n || !this.sym("khatam")) return null;
    return { t: "if", c, y, n };
  }
  private pLet(): Expr | null {
    if (!this.sym("maanlo")) return null;
    const name = this.name(); if (name === null || !this.sym("=")) return null;
    const v = this.expr(); if (!v || !this.sym("mein")) return null;
    const body = this.expr(); if (!body || !this.sym("khatam")) return null;
    return { t: "let", name, v, body };
  }
  private pLoop(): Expr | null {
    if (!this.sym("ghumao")) return null;
    const b = this.wrap("(", () => this.list(() => {
      const name = this.name(); if (name === null || !this.sym("=")) return null;
      const v = this.expr();
      return v && { name, v };
    }), ")");
    if (!b) return null;
    const body = this.wrap("{", () => this.expr(), "}");
    return body && { t: "loop", names: b.map((x) => x.name), init: b.map((x) => x.v), body };
  }
  /** chuno is shorthand for nested agar. */
  private pChoice(): Expr | null {
    if (!this.sym("chuno")) return null;
    return this.wrap("{", () => {
      const arms: [Expr, Expr][] = [];
      for (;;) {
        const arm = this.attempt<[Expr, Expr]>(() => {
          const c = this.expr(); if (!c || !this.sym("=>")) return null;
          const r = this.expr(); return r && this.sym(";") ? [c, r] : null;
        });
        if (!arm) break;
        arms.push(arm);
      }
      if (!arms.length || !this.sym("warna") || !this.sym("=>")) return null;
      const last = this.expr();
      return last && this.sym(";") ? arms.reduceRight<Expr>((rest, [c, r]) => ({ t: "if", c, y: r, n: rest }), last) : null;
    }, "}");
  }
  private chain(term: () => Expr | null, op: () => ((a: Expr, b: Expr) => Expr) | null): Expr | null {
    const first = term();
    if (!first) return null;
    let x: Expr = first;
    for (;;) {
      const left = x;
      const y: Expr | null = this.attempt<Expr>(() => { const f = op(); if (!f) return null; const b = term(); return b && f(left, b); });
      if (!y) return x;
      x = y;
    }
  }
  private pOr = (): Expr | null => this.chain(this.pAnd, () => (this.sym("ya") ? (a, b) => ({ t: "if", c: a, y: TRUE, n: b }) : null));
  private pAnd = (): Expr | null => this.chain(this.pNot, () => (this.sym("aur") ? (a, b) => ({ t: "if", c: a, y: b, n: FALSE }) : null));
  private pNot = (): Expr | null =>
    this.attempt<Expr>(() => { if (!this.sym("nahi")) return null; const e = this.pNot(); return e && { t: "if", c: e, y: FALSE, n: TRUE }; }) ?? this.pCompare();
  private pCompare = (): Expr | null => {
    const a = this.pAdd();
    if (!a) return null;
    const flip = (c: Expr): Expr => ({ t: "if", c, y: FALSE, n: TRUE });
    const less = (x: Expr, y: Expr): Expr => ({ t: "op", op: "<", a: x, b: y });
    const same = (x: Expr, y: Expr): Expr => ({ t: "op", op: "==", a: x, b: y });
    const forms: [string, (b: Expr) => Expr][] = [
      ["<=", (b) => flip(less(b, a))], [">=", (b) => flip(less(a, b))], ["!=", (b) => flip(same(a, b))],
      ["==", (b) => same(a, b)], ["<", (b) => less(a, b)], [">", (b) => less(b, a)],
    ];
    for (const [s, make] of forms) {
      const r = this.attempt(() => { if (!this.sym(s)) return null; const b = this.pAdd(); return b && make(b); });
      if (r) return r;
    }
    return a;
  };
  private pAdd = (): Expr | null => this.chain(this.pMul, () =>
    this.sym("+") ? (a, b) => ({ t: "op", op: "+", a, b })
    : this.sym("-") ? (a, b) => ({ t: "op", op: "+", a, b: { t: "op", op: "*", a: MINUS, b } }) : null);
  private pMul = (): Expr | null => this.chain(this.pUnary, () => {
    for (const op of ["*", "//", "%"] as const) if (this.sym(op)) return (a, b) => ({ t: "op", op, a, b });
    return null;
  });
  private pUnary = (): Expr | null =>
    this.attempt<Expr>(() => { if (!this.sym("-")) return null; const e = this.pUnary(); return e && { t: "op", op: "*", a: MINUS, b: e }; }) ?? this.pPrimary();

  private pPrimary(): Expr | null {
    const num = this.attempt<Expr>(() => {
      this.space();
      const m = /^-?[0-9]+/.exec(this.s.slice(this.i, this.i + 400));
      if (!m) return null;
      this.i += m[0].length; this.space();
      return { t: "num", n: BigInt.asIntN(64, BigInt(m[0])) };
    });
    if (num) return num;
    if (this.sym("sahi")) return TRUE;
    if (this.sym("galat")) return FALSE;
    const items = this.wrap("[", () => this.list(() => this.expr()), "]");
    if (items) return items.reduceRight<Expr>((r, h) => ({ t: "cons", h, r }), { t: "nil" });
    const join = this.attempt<Expr>(() => {
      if (!this.sym("jodo")) return null;
      return this.wrap<Expr>("(", () => { const h = this.expr(); if (!h || !this.sym(",")) return null; const r = this.expr(); return r && { t: "cons", h, r }; }, ")");
    });
    if (join) return join;
    for (const [w, t] of [["pehla", "first"], ["baaki", "rest"], ["khaliHai", "isnil"]] as const) {
      const e = this.attempt(() => (this.sym(w) ? this.wrap("(", () => this.expr(), ")") : null));
      if (e) return { t, e };
    }
    if (this.sym("khali")) return { t: "nil" };
    const again = this.attempt(() => (this.sym("dobara") ? this.wrap("(", () => this.list(() => this.expr()), ")") : null));
    if (again) return { t: "recur", args: again };
    const name = this.name();
    if (name !== null) {
      const args = this.wrap("(", () => this.list(() => this.expr()), ")");
      return args ? { t: "call", name, args } : { t: "var", name };
    }
    return this.wrap("(", () => this.expr(), ")");
  }
}

export function parse(source: string): [Defs, Expr] {
  const s = source.split("\n").map((l) => { const h = l.indexOf("#"); return h < 0 ? l : l.slice(0, h); }).join("\n") + "\n";
  const p = new Parser(s);
  const r = p.program();
  if (!r) return fail("BOLI parse error: could not read the program");
  if (p.i < s.length) return fail(`BOLI parse error: could not read all the program; remaining text: ${s.slice(p.i)}`);
  return r;
}

/* ---------- interpreter ---------- */

const MAX_STEPS = 3_000_000;
const wrap64 = (n: bigint) => BigInt.asIntN(64, n);
const ZERO = BigInt(0);
const floorDiv = (a: bigint, b: bigint) => { const q = a / b; return a % b !== ZERO && a < ZERO !== b < ZERO ? q - BigInt(1) : q; };
const later = (f: () => Value) => new Lazy(f);

/** A sahi or galat that isn't worked out until something looks at it. */
function answer(f: () => boolean): Value {
  const l = new Lazy(() => ({ t: "bool", b: f() }));
  return { t: "bool", get b() { return (l.get() as { b: boolean }).b; } };
}

function same(a: Value, b: Value): boolean {
  for (;;) {
    if (a.t !== b.t) return false;
    if (a.t === "num") return a.n === (b as typeof a).n;
    if (a.t === "bool") return a.b === (b as typeof a).b;
    if (a.t === "nil") return true;
    if (a.t === "recur") { const o = (b as typeof a).next; return a.next.length === o.length && a.next.every((x, i) => same(x.get(), o[i].get())); }
    const o = b as typeof a;
    if (!same(a.h.get(), o.h.get())) return false;
    [a, b] = [a.r.get(), o.r.get()];
  }
}

export function show(v: Value): string {
  switch (v.t) {
    case "num": return v.n.toString();
    case "bool": return v.b ? "sahi" : "galat";
    case "nil": return "[]";
    case "recur": return "<internal loop value>";
    case "pair": {
      let out = `[${show(v.h.get())}`, r = v.r.get(), n = 0;
      while (r.t === "pair") {
        if (++n > 5000) return fail("This list never ends, so it can't be printed");
        out += `, ${show(r.h.get())}`; r = r.r.get();
      }
      return out + (r.t === "nil" ? "]" : ` | ${show(r)}]`);
    }
  }
}

function interpret(defs: Defs, program: Expr): Value {
  let steps = 0;
  /** Things with no calls or loops always finish, so work them out now and keep any error for later. */
  const soon = (e: Expr, env: Env): Lazy => {
    const l = later(() => go(e, env));
    if (quick(e)) try { l.get(); } catch (x) { if (!(x instanceof BoliError)) throw x; }
    return l;
  };
  const quick = (e: Expr): boolean => e.t === "num" || e.t === "bool" || e.t === "nil" || e.t === "var" || (e.t === "op" && quick(e.a) && quick(e.b));

  const go = (e: Expr, env: Env): Value => {
    for (;;) {
      if (++steps > MAX_STEPS) fail("Stopped after 3 million steps. Is there a loop that never ends?");
      switch (e.t) {
        case "num": case "bool": case "nil": return e;
        case "op": {
          if (e.op === "==") { const l = e.a, m = e.b, at = env; return answer(() => same(go(l, at), go(m, at))); }
          const a = go(e.a, env);
          const wrong = (b: () => Value) => fail(`BOLI runtime type error: arithmetic/comparison expected numbers; got ${show(a)} and ${show(b())}`);
          // like the original, a wrong left side is reported before the right side is looked at
          if (a.t !== "num") { const right = e.b, at = env; return wrong(() => go(right, at)); }
          const b = go(e.b, env);
          if (a.t === "num" && b.t === "num") {
            if (e.op === "+") return { t: "num", n: wrap64(a.n + b.n) };
            if (e.op === "*") return { t: "num", n: wrap64(a.n * b.n) };
            if (e.op === "<") return { t: "bool", b: a.n < b.n };
            if (b.n === ZERO) return fail(`BOLI runtime type error: ${e.op === "//" ? "integer division" : "remainder"} requires a non-zero divisor`);
            return { t: "num", n: e.op === "//" ? wrap64(floorDiv(a.n, b.n)) : a.n - floorDiv(a.n, b.n) * b.n };
          }
          return wrong(() => b);
        }
        case "if": {
          const c = go(e.c, env);
          if (c.t !== "bool") return fail(`BOLI runtime type error: conditional expected a Boolean, got ${show(c)}`);
          e = c.b ? e.y : e.n;
          continue;
        }
        case "var": {
          const name = e.name;
          let s = env;
          while (s && s.name !== name) s = s.up;
          return s ? s.v.get() : fail(`BOLI runtime error: unbound variable ${name}`);
        }
        case "let": env = { name: e.name, v: soon(e.v, env), up: env }; e = e.body; continue;
        case "call": {
          const d = defs.get(e.name);
          if (!d) return fail(`BOLI runtime error: no function named ${e.name}`);
          if (d.params.length !== e.args.length) return fail(`BOLI runtime error: function ${e.name} expects ${d.params.length} arguments, got ${e.args.length}`);
          let inner: Env = null;
          for (let i = e.args.length - 1; i >= 0; i--) inner = { name: d.params[i], v: soon(e.args[i], env), up: inner };
          env = inner; e = d.body;
          continue;
        }
        case "cons": { const { h, r } = e, at = env; return { t: "pair", h: soon(h, at), r: soon(r, at) }; }
        case "first": case "rest": {
          const v = go(e.e, env);
          if (v.t !== "pair") return fail(`BOLI runtime error: ${e.t === "first" ? "pehla" : "baaki"} expected a non-empty list, got ${show(v)}`);
          return (e.t === "first" ? v.h : v.r).get();
        }
        case "isnil": { const inner = e.e, at = env; return answer(() => go(inner, at).t === "nil"); }
        case "recur": { const at = env; return { t: "recur", next: e.args.map((a) => soon(a, at)) }; }
        case "loop": {
          const { names, init, body } = e, outer = env;
          let values = init.map((v) => soon(v, outer));
          for (;;) {
            let inner = outer;
            for (let i = names.length - 1; i >= 0; i--) inner = { name: names[i], v: values[i], up: inner };
            const r = go(body, inner);
            if (r.t !== "recur") return r;
            if (r.next.length !== names.length) return fail("BOLI runtime error: dobara expected one next value per loop variable");
            values = r.next;
          }
        }
      }
    }
  };
  return go(program, null);
}

export type Result = { ok: true; text: string } | { ok: false; text: string };

export function run(source: string): Result {
  try {
    const [defs, e] = parse(source);
    return { ok: true, text: show(interpret(defs, e)) };
  } catch (e) {
    if (e instanceof BoliError) return { ok: false, text: e.message };
    if (e instanceof RangeError) return { ok: false, text: "This went too deep. A function may be calling itself without stopping." };
    throw e;
  }
}
