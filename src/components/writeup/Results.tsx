import { useMemo, useState } from "react";
import { Check, Minus } from "lucide-react";
import { domains, headline as h, rules } from "@/data/results";
import { Badge, FilterPill, Segmented, SectionHeading, pct } from "./ui";

type Mode = "greedy" | "sampled";
type View = "chart" | "table";

function rowVals(r: (typeof rules)[number], mode: Mode) {
  if (mode === "greedy") return { base: r.greedy.base / r.n, grpo: r.greedy.grpo / r.n, sft: r.greedy.sft / r.n };
  return { base: r.sampled.base.mean, grpo: r.sampled.grpo.mean, sft: r.sampled.sft.mean };
}

function PerRule({ mode }: { mode: Mode }) {
  const [view, setView] = useState<View>("chart");
  const [showSft, setShowSft] = useState(false);
  return (
    <div className="card p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-lg font-semibold">Per-rule full-repair rate</h3>
        <div className="flex flex-wrap items-center gap-3">
          <label className="inline-flex items-center gap-2 text-sm text-muted-foreground">
            <input type="checkbox" checked={showSft} onChange={(e) => setShowSft(e.target.checked)} className="size-4 accent-[var(--sft)]" />
            Overlay synthetic SFT
          </label>
          <Segmented label="Per-rule view" size="sm" value={view} onChange={setView} options={[{ value: "chart", label: "Chart" }, { value: "table", label: "Table" }]} />
        </div>
      </div>
      <ul className="mt-4 flex flex-wrap gap-4 text-xs text-muted-foreground" aria-label="Legend">
        <li className="inline-flex items-center gap-1.5"><span className="size-2.5 rounded-full border-2 border-baseline bg-card" aria-hidden="true" />Base Qwen3-4B (hollow)</li>
        <li className="inline-flex items-center gap-1.5"><span className="size-2.5 rounded-full bg-grpo" aria-hidden="true" />GRPO R1 (solid)</li>
        {showSft && <li className="inline-flex items-center gap-1.5"><span className="size-2.5 rotate-45 bg-sft" aria-hidden="true" />Synthetic SFT (diamond)</li>}
      </ul>
      {view === "chart" ? (
        <div className="mt-6 space-y-5" role="img" aria-label="Dumbbell chart of per-rule repair rates. Switch to Table for exact figures.">
          {rules.map((r) => {
            const v = rowVals(r, mode);
            const lo = Math.min(v.base, v.grpo), hi = Math.max(v.base, v.grpo);
            return (
              <div key={r.rule} className="grid grid-cols-1 gap-1 sm:grid-cols-[13rem_minmax(0,1fr)_5rem] sm:items-center sm:gap-4">
                <div className="min-w-0">
                  <code className="text-sm">{r.rule}</code> <span className="text-xs text-muted-foreground tnum">n={r.n}</span>
                </div>
                <div className="relative h-6">
                  <div className="absolute inset-x-0 top-1/2 h-px bg-border" />
                  {[0.25, 0.5, 0.75].map((t) => <div key={t} className="absolute top-1 bottom-1 w-px bg-border/70" style={{ left: `${t * 100}%` }} />)}
                  <div className="absolute top-1/2 h-1 -translate-y-1/2 bg-grpo/40" style={{ left: `${lo * 100}%`, width: `${(hi - lo) * 100}%` }} />
                  {showSft && <div className="absolute top-1/2 size-2.5 -translate-x-1/2 -translate-y-1/2 rotate-45 bg-sft" style={{ left: `${v.sft * 100}%` }} />}
                  <div className="absolute top-1/2 size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-baseline bg-card" style={{ left: `${v.base * 100}%` }} />
                  <div className="absolute top-1/2 size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-grpo" style={{ left: `${v.grpo * 100}%` }} />
                </div>
                <div className="text-sm font-medium text-grpo tnum sm:text-right">+{((v.grpo - v.base) * 100).toFixed(1)} pp</div>
              </div>
            );
          })}
          <div className="hidden sm:grid grid-cols-[13rem_minmax(0,1fr)_5rem] gap-4 text-xs text-muted-foreground tnum">
            <span /><div className="flex justify-between"><span>0%</span><span>50%</span><span>100%</span></div><span />
          </div>
        </div>
      ) : (
        <div className="mt-6 overflow-x-auto">
          <table className="w-full min-w-[36rem] text-sm tnum">
            <caption className="sr-only">Per-rule full-repair rate, {mode === "greedy" ? "greedy decoding" : "4× sampled, mean ± std and pass@4"}</caption>
            <thead><tr className="border-b border-border text-left text-muted-foreground">
              <th scope="col" className="py-2 pr-3 font-medium">Rule</th><th scope="col" className="py-2 pr-3 font-medium text-right">n</th>
              <th scope="col" className="py-2 pr-3 font-medium text-right">Base</th><th scope="col" className="py-2 pr-3 font-medium text-right">GRPO R1</th>
              {showSft && <th scope="col" className="py-2 pr-3 font-medium text-right">SFT</th>}
              <th scope="col" className="py-2 font-medium text-right">Δ pp</th>
            </tr></thead>
            <tbody>
              {rules.map((r) => {
                const v = rowVals(r, mode);
                const cell = (k: "base" | "grpo" | "sft") =>
                  mode === "greedy" ? `${pct(v[k])} (${r.greedy[k]})` : `${pct(r.sampled[k].mean)} ± ${(r.sampled[k].std * 100).toFixed(1)} · p@4 ${pct(r.sampled[k].pass4, 0)}`;
                return (
                  <tr key={r.rule} className="border-b border-border/60">
                    <th scope="row" className="py-2 pr-3 text-left font-normal"><code>{r.rule}</code></th>
                    <td className="py-2 pr-3 text-right">{r.n}</td>
                    <td className="py-2 pr-3 text-right">{cell("base")}</td>
                    <td className="py-2 pr-3 text-right font-medium text-grpo">{cell("grpo")}</td>
                    {showSft && <td className="py-2 pr-3 text-right text-sft">{cell("sft")}</td>}
                    <td className="py-2 text-right">+{((v.grpo - v.base) * 100).toFixed(1)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

type DFilter = "all" | "improved" | "tied" | "regressed";

function Domains() {
  const [filter, setFilter] = useState<DFilter>("all");
  const [q, setQ] = useState("");
  const tagged = useMemo(() => domains.map((d) => ({ ...d, delta: d.grpo - d.base })).sort((a, b) => b.delta - a.delta || b.n - a.n), []);
  const counts = {
    all: tagged.length,
    improved: tagged.filter((d) => d.delta > 0).length,
    tied: tagged.filter((d) => d.delta === 0).length,
    regressed: tagged.filter((d) => d.delta < 0).length,
  };
  const rows = tagged.filter((d) =>
    (filter === "all" || (filter === "improved" ? d.delta > 0 : filter === "tied" ? d.delta === 0 : d.delta < 0)) &&
    d.domain.toLowerCase().includes(q.trim().toLowerCase()));
  return (
    <div className="card p-5 sm:p-6">
      <h3 className="text-lg font-semibold">23 unseen domains</h3>
      <div className="mt-4 grid gap-3 sm:flex sm:flex-wrap sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter domains">
          <FilterPill active={filter === "all"} onClick={() => setFilter("all")}>All {counts.all}</FilterPill>
          <FilterPill active={filter === "improved"} onClick={() => setFilter("improved")}>Improved ({counts.improved})</FilterPill>
          <FilterPill active={filter === "tied"} onClick={() => setFilter("tied")}>Tied ({counts.tied})</FilterPill>
          <FilterPill active={filter === "regressed"} onClick={() => setFilter("regressed")}>Regressed ({counts.regressed})</FilterPill>
        </div>
        <div>
          <label htmlFor="domain-search" className="sr-only">Search domains</label>
          <input id="domain-search" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search domain…"
            className="w-full sm:w-56 rounded-md border border-input bg-card px-3 py-1.5 text-sm placeholder:text-muted-foreground" />
        </div>
      </div>
      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[32rem] text-sm tnum">
          <caption className="sr-only">Full repairs per held-out domain, base versus GRPO R1</caption>
          <thead><tr className="border-b border-border text-left text-muted-foreground">
            <th scope="col" className="py-2 pr-3 font-medium">Domain</th><th scope="col" className="py-2 pr-3 font-medium text-right">n</th>
            <th scope="col" className="py-2 pr-3 font-medium text-right">Base</th><th scope="col" className="py-2 pr-3 font-medium text-right">GRPO R1</th>
            <th scope="col" className="py-2 font-medium text-right">Δ</th>
          </tr></thead>
          <tbody aria-live="polite">
            {rows.map((d) => {
              const ng = d.domain === "ekitistate.gov.ng";
              return (
                <tr key={d.domain} className={ng ? "border-b border-border/60 bg-grpo-tint" : "border-b border-border/60"}>
                  <th scope="row" className="py-2 pr-3 text-left font-normal">
                    <code>{d.domain}</code> <span className="text-xs text-muted-foreground">{d.country}</span>
                    {ng && <span className="ml-2"><Badge tone="grpo">Nigerian state domain</Badge></span>}
                  </th>
                  <td className="py-2 pr-3 text-right">{d.n}</td>
                  <td className="py-2 pr-3 text-right">{d.base}</td>
                  <td className="py-2 pr-3 text-right font-medium">{d.grpo}</td>
                  <td className="py-2 text-right">
                    {d.delta > 0 ? <Badge tone="pass"><Check className="size-3" aria-hidden="true" />+{d.delta}</Badge>
                      : d.delta === 0 ? <Badge tone="neutral"><Minus className="size-3" aria-hidden="true" />0 tied</Badge>
                      : <Badge tone="fail">{d.delta}</Badge>}
                  </td>
                </tr>
              );
            })}
            {rows.length === 0 && <tr><td colSpan={5} className="py-6 text-center text-muted-foreground">No domains match.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function General() {
  const items = [
    { name: "GSM8K", ...h.general.gsm8k },
    { name: "MMLU", ...h.general.mmlu },
  ];
  return (
    <div className="card p-5 sm:p-6">
      <h3 className="text-lg font-semibold">General-capability regression check</h3>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        {items.map((it) => (
          <div key={it.name} className="rounded-md border border-border p-4">
            <p className="font-mono text-sm">{it.name} <span className="text-muted-foreground tnum">n={it.n.toLocaleString("en-US")}</span></p>
            <dl className="mt-3 grid grid-cols-2 gap-2 tnum">
              <div><dt className="text-xs text-muted-foreground">Base</dt><dd className="text-xl font-semibold text-baseline">{pct(it.base, 2)}</dd></div>
              <div><dt className="text-xs text-muted-foreground">GRPO R1</dt><dd className="text-xl font-semibold text-grpo">{pct(it.grpo, 2)}</dd></div>
            </dl>
            <p className="mt-3 text-sm text-muted-foreground tnum">{it.deltaPp.toFixed(2)} pp · McNemar exact p = {it.p.toFixed(2)} · not significant</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function Results() {
  const [mode, setMode] = useState<Mode>("greedy");
  return (
    <section aria-labelledby="results" className="py-16 border-t border-border">
      <SectionHeading id="results" eyebrow="§3 · Evaluation" title="Held-out test results">
        <p className="tnum">{h.heldOut.n} sections from {h.heldOut.domains} domains never seen in training.</p>
      </SectionHeading>
      <div className="mb-6">
        <Segmented label="Decoding mode" value={mode} onChange={setMode} options={[
          { value: "greedy", label: <>Greedy <code className="text-xs">temp=0</code></> },
          { value: "sampled", label: <>4× sampled <code className="text-xs">temp=1.0</code></> },
        ]} />
      </div>
      <div className="space-y-6">
        <PerRule mode={mode} />
        <Domains />
        <General />
      </div>
    </section>
  );
}
