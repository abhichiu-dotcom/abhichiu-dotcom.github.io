"use client";

import { useId, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { Play } from "lucide-react";
import { boliExamples } from "@/content/boliExamples";
import { run, words, type Result } from "@/lib/boli";
import { letters } from "@/lib/formations";
import { CrowdCanvas } from "./CrowdCanvas";

const colors = ["#ff94d2", "#ffb3a0", "#ffd27a"];
const boli = letters("बोली", '700 SIZE "Anek Devanagari Variable", "Noto Sans Devanagari", sans-serif', colors, 150);

/** Write BOLI, run it, and the crowd spells the answer. */
export function BoliPlayground() {
  const [code, setCode] = useState(boliExamples[0].code);
  const [result, setResult] = useState<Result | null>(null);
  const stage = useRef<HTMLDivElement>(null);
  const id = useId();

  const said = result?.ok && result.text.length <= 14 ? result.text : null;
  const shape = useMemo(() => (said === null ? boli : letters(said, '800 SIZE "Mona Sans Variable", sans-serif', colors, 140)), [said]);
  const parts = useMemo(() => code.split(/(#[^\n]*|[\p{L}][\p{L}\p{N}_]*)/u), [code]);
  const used = useMemo(() => [...new Set(code.replace(/#[^\n]*/g, "").match(/[\p{L}][\p{L}\p{N}_]*/gu) ?? [])].filter((w) => Object.hasOwn(words, w)), [code]);

  const go = (source = code) => setResult(run(source));
  const keys = (e: KeyboardEvent) => { if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) { e.preventDefault(); go(); } };

  return (
    <div className="relative">
      <CrowdCanvas formation={shape} stage={stage} dots={1100} label={said === null ? "The word boli in Hindi, drawn by a crowd of dots" : `The answer, ${said}, drawn by a crowd of dots`} />
      <div ref={stage} className="pointer-events-none mx-auto -mb-[12%] -mt-[11%] aspect-[100/75] w-[68%]" />

      <div className="relative z-10 overflow-hidden rounded-xl bg-[#1d0717] ring-1 ring-white/15">
        <div className="no-bar flex overflow-x-auto border-b border-white/10 px-1.5" role="group" aria-label="Example programs">
          {boliExamples.map((x) => (
            <button key={x.name} type="button" aria-pressed={x.code === code} onClick={() => { setCode(x.code); go(x.code); }}
              className={`min-h-11 shrink-0 cursor-pointer border-b-2 px-3 text-[0.9375rem] font-medium transition-colors ${x.code === code ? "border-[var(--accent)] text-ink" : "border-transparent text-ink/65 hover:text-ink"}`}>{x.name}</button>
          ))}
        </div>

        <label htmlFor={id} className="sr-only">BOLI program</label>
        <div className="boli-code grid h-[13.5rem] overflow-auto">
          <pre aria-hidden="true">
            {parts.map((s, i) => s.startsWith("#") ? <i key={i}>{s}</i> : Object.hasOwn(words, s) ? <b key={i}>{s}</b> : s)}{"\n"}
          </pre>
          <textarea id={id} value={code} onChange={(e) => setCode(e.target.value)} onKeyDown={keys} spellCheck={false} autoCapitalize="off" autoCorrect="off" autoComplete="off" />
        </div>

        <div className="flex min-h-[4.5rem] items-center gap-4 border-t border-white/10 px-4 py-3">
          <button type="button" onClick={() => go()} className="btn btn-solid min-h-11 shrink-0 px-4"><Play size={16} fill="currentColor" /> Run</button>
          <p role="status" className={`max-h-16 min-w-0 flex-1 overflow-y-auto break-words text-[0.9375rem] leading-snug ${result && !result.ok ? "text-[#ffb09f]" : "text-ink"}`}>
            {!result ? "Change anything, then run it." : result.ok ? <>Answer: <span className="font-semibold">{result.text}</span></> : result.text}
          </p>
        </div>
      </div>

      <p className="relative z-10 mt-3 text-[0.9375rem] leading-relaxed text-ink/75">
        {used.length > 0 && <span className="sr-only">In English: </span>}
        {used.map((w) => <span key={w} className="mr-4 inline-block"><span lang="hi-Latn" className="font-medium text-[var(--accent)]">{w}</span> {words[w]}</span>)}
      </p>
    </div>
  );
}
