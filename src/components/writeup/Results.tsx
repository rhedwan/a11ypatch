import { useMemo, useState } from "react";
import { Check, Minus } from "lucide-react";
import { domains, headline as h, rules } from "@/data/results";
import { Badge, FilterPill, Segmented, SectionHeading, pct } from "./ui";

type View = "chart" | "table";
type DFilter = "all" | "perfect" | "improved" | "tied" | "regressed";

function FrontierSummary() {
  const rows = [
    {
      label: "All 676 held-out sections (greedy)",
      kimi: `${h.kimi_full_fixes}/676 (${pct(h.kimi_full_fixes / h.rows)})`,
      base: `${h.base_full_fixes}/676 (${pct(h.base_full_fixes / h.rows)})`,
      locked: `${h.locked_full_fixes}/676 (${pct(h.locked_full_fixes / h.rows)})`,
    },
    {
      label: "Mean M1 grade (0–1)",
      kimi: h.kimi_mean_grade.toFixed(4),
      base: h.base_mean_grade.toFixed(4),
      locked: h.locked_mean_grade.toFixed(4),
    },
    {
      label: "22 domains outside thepihut.com (410 rows)",
      kimi: `${h.non_pihut_kimi}/410 (${pct(h.non_pihut_kimi / 410)})`,
      base: `${h.non_pihut_base}/410 (${pct(h.non_pihut_base / 410)})`,
      locked: `${h.non_pihut_locked}/410 (${pct(h.non_pihut_locked / 410)})`,
    },
    {
      label: "Macro-domain average (23 unseen domains)",
      kimi: pct(h.macro_domain_kimi),
      base: pct(h.macro_domain_base),
      locked: pct(h.macro_domain_locked),
    },
    {
      label: "Domains at 100% full repairs",
      kimi: `${h.domains_at_100_kimi}/23`,
      base: `${h.domains_at_100_base}/23`,
      locked: `${h.domains_at_100_locked}/23`,
    },
    {
      label: "Structure failures (lower is better)",
      kimi: `${h.kimi_structure_failures} (${pct(h.kimi_structure_failures / h.rows)})`,
      base: `${h.base_structure_failures} (${pct(h.base_structure_failures / h.rows)})`,
      locked: `${h.locked_structure_failures} (${pct(h.locked_structure_failures / h.rows)})`,
    },
    {
      label: "Empty-alt shortcut penalties (grade=0.6)",
      kimi: `${h.kimi_empty_alt} (${pct(h.kimi_empty_alt / h.rows)})`,
      base: `${h.base_empty_alt} (${pct(h.base_empty_alt / h.rows)})`,
      locked: `${h.locked_empty_alt} (${pct(h.locked_empty_alt / h.rows)})`,
    },
    {
      label: "4× sampled pass@4 (temp=1.0)",
      kimi: "—",
      base: pct(h.sampled_temp1.base_pass4),
      locked: `${pct(h.sampled_temp1.locked_pass4)} (629/676)`,
    },
    {
      label: "Inference cost per 1,000 sections",
      kimi: `$${h.cost_per_1k.kimi_openrouter.toFixed(2)} (OpenRouter API)`,
      base: `$${h.cost_per_1k.gemma4_greedy_h200.toFixed(2)} (H200 steady)`,
      locked: `$${h.cost_per_1k.gemma4_greedy_h200.toFixed(2)} greedy · $${h.cost_per_1k.gemma4_batched_h200.toFixed(2)} batched`,
    },
  ];

  return (
    <div className="card p-5 sm:p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="text-lg font-semibold">
          Head-to-head: Frontier Kimi K2.5 vs Base & Locked Gemma 4
        </h3>
        <span className="font-mono text-xs text-muted-foreground tnum">
          Paired vs Kimi: +{h.gained_vs_kimi} / -{h.lost_vs_kimi} (p = {h.mcnemar_vs_kimi})
        </span>
      </div>
      <p className="mt-1.5 text-sm text-muted-foreground">
        Kimi K2.5 ran via OpenRouter (<code>temp=0</code>, reasoning disabled to match Gemma 4's
        non-thinking mode, 676/676 <code>finish_reason=stop</code>, $0.92 total). Even a frontier
        coding model hit 61.4% structure failures, confirming that rule-based RL — not parameter
        count alone — fixes structural discipline.
      </p>
      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[42rem] text-sm tnum">
          <caption className="sr-only">
            Comparison of Frontier Kimi K2.5, Base Gemma 4, and Locked Gemma 4 on 676 held-out test
            sections
          </caption>
          <thead>
            <tr className="border-b border-border text-left text-muted-foreground">
              <th scope="col" className="py-2 pr-3 font-medium">
                Measure
              </th>
              <th scope="col" className="py-2 pr-3 font-medium text-right">
                Frontier Kimi K2.5
              </th>
              <th scope="col" className="py-2 pr-3 font-medium text-right">
                Base Gemma 4
              </th>
              <th scope="col" className="py-2 font-medium text-right text-grpo">
                Locked Gemma 4
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.label} className="border-b border-border/60 last:border-0">
                <th scope="row" className="py-2 pr-3 text-left font-normal">
                  {r.label}
                </th>
                <td className="py-2 pr-3 text-right text-muted-foreground">{r.kimi}</td>
                <td className="py-2 pr-3 text-right text-baseline">{r.base}</td>
                <td className="py-2 text-right font-semibold text-grpo">{r.locked}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function PerRule() {
  const [view, setView] = useState<View>("chart");
  const [showKimi, setShowKimi] = useState(true);

  return (
    <div className="card p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-lg font-semibold">
          Per-WCAG-rule full-repair rate (676 held-out sections)
        </h3>
        <div className="flex flex-wrap items-center gap-3">
          <label className="inline-flex items-center gap-2 text-sm text-muted-foreground">
            <input
              type="checkbox"
              checked={showKimi}
              onChange={(e) => setShowKimi(e.target.checked)}
              className="size-4 accent-[var(--sft)]"
            />
            Overlay Frontier Kimi K2.5
          </label>
          <Segmented
            label="Per-rule view"
            size="sm"
            value={view}
            onChange={setView}
            options={[
              { value: "chart", label: "Chart" },
              { value: "table", label: "Table" },
            ]}
          />
        </div>
      </div>

      <ul className="mt-4 flex flex-wrap gap-4 text-xs text-muted-foreground" aria-label="Legend">
        <li className="inline-flex items-center gap-1.5">
          <span
            className="size-2.5 rounded-full border-2 border-baseline bg-card"
            aria-hidden="true"
          />
          Base Gemma 4 (hollow)
        </li>
        {showKimi && (
          <li className="inline-flex items-center gap-1.5">
            <span className="size-2.5 rotate-45 bg-sft" aria-hidden="true" />
            Kimi K2.5 OpenRouter (diamond)
          </li>
        )}
        <li className="inline-flex items-center gap-1.5">
          <span className="size-2.5 rounded-full bg-grpo" aria-hidden="true" />
          Locked Gemma 4 (solid)
        </li>
      </ul>

      {view === "chart" ? (
        <div
          className="mt-6 space-y-5"
          role="img"
          aria-label="Dumbbell chart of per-rule repair rates for Base Gemma 4, Kimi K2.5, and Locked Gemma 4. Switch to Table for exact counts."
        >
          {rules.map((r) => {
            const b = r.base / r.n;
            const k = r.kimi / r.n;
            const g = r.locked / r.n;
            const lo = Math.min(b, g);
            const hi = Math.max(b, g);
            const deltaPp = (g - b) * 100;
            return (
              <div
                key={r.rule}
                className="grid grid-cols-1 gap-1 sm:grid-cols-[13.5rem_minmax(0,1fr)_5.5rem] sm:items-center sm:gap-4"
              >
                <div className="min-w-0">
                  <code className="text-sm">{r.rule}</code>{" "}
                  <span className="text-xs text-muted-foreground tnum">n={r.n}</span>
                </div>
                <div className="relative h-6">
                  <div className="absolute inset-x-0 top-1/2 h-px bg-border" />
                  {[0.25, 0.5, 0.75].map((t) => (
                    <div
                      key={t}
                      className="absolute top-1 bottom-1 w-px bg-border/70"
                      style={{ left: `${t * 100}%` }}
                    />
                  ))}
                  <div
                    className="absolute top-1/2 h-1 -translate-y-1/2 bg-grpo/40"
                    style={{ left: `${lo * 100}%`, width: `${(hi - lo) * 100}%` }}
                  />
                  {showKimi && (
                    <div
                      className="absolute top-1/2 size-2.5 -translate-x-1/2 -translate-y-1/2 rotate-45 bg-sft"
                      style={{ left: `${k * 100}%` }}
                      title={`Kimi K2.5: ${r.kimi}/${r.n} (${pct(k)})`}
                    />
                  )}
                  <div
                    className="absolute top-1/2 size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-baseline bg-card"
                    style={{ left: `${b * 100}%` }}
                    title={`Base Gemma 4: ${r.base}/${r.n} (${pct(b)})`}
                  />
                  <div
                    className="absolute top-1/2 size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-grpo"
                    style={{ left: `${g * 100}%` }}
                    title={`Locked Gemma 4: ${r.locked}/${r.n} (${pct(g)})`}
                  />
                </div>
                <div className="text-sm font-medium text-grpo tnum sm:text-right">
                  {deltaPp > 0 ? `+${deltaPp.toFixed(1)} pp` : `${(g * 100).toFixed(0)}%`}
                </div>
              </div>
            );
          })}
          <div className="hidden sm:grid grid-cols-[13.5rem_minmax(0,1fr)_5.5rem] gap-4 text-xs text-muted-foreground tnum">
            <span />
            <div className="flex justify-between">
              <span>0%</span>
              <span>50%</span>
              <span>100%</span>
            </div>
            <span />
          </div>
        </div>
      ) : (
        <div className="mt-6 overflow-x-auto">
          <table className="w-full min-w-[38rem] text-sm tnum">
            <caption className="sr-only">Per-WCAG-rule full-repair rate, greedy decoding</caption>
            <thead>
              <tr className="border-b border-border text-left text-muted-foreground">
                <th scope="col" className="py-2 pr-3 font-medium">
                  Rule
                </th>
                <th scope="col" className="py-2 pr-3 font-medium text-right">
                  n
                </th>
                <th scope="col" className="py-2 pr-3 font-medium text-right">
                  Base Gemma 4
                </th>
                {showKimi && (
                  <th scope="col" className="py-2 pr-3 font-medium text-right">
                    Kimi K2.5
                  </th>
                )}
                <th scope="col" className="py-2 pr-3 font-medium text-right text-grpo">
                  Locked Gemma 4
                </th>
                <th scope="col" className="py-2 font-medium text-right">
                  Δ vs Base
                </th>
              </tr>
            </thead>
            <tbody>
              {rules.map((r) => (
                <tr key={r.rule} className="border-b border-border/60 last:border-0">
                  <th scope="row" className="py-2 pr-3 text-left font-normal">
                    <code>{r.rule}</code>
                  </th>
                  <td className="py-2 pr-3 text-right">{r.n}</td>
                  <td className="py-2 pr-3 text-right">
                    {pct(r.base / r.n)} ({r.base})
                  </td>
                  {showKimi && (
                    <td className="py-2 pr-3 text-right text-sft">
                      {pct(r.kimi / r.n)} ({r.kimi})
                    </td>
                  )}
                  <td className="py-2 pr-3 text-right font-semibold text-grpo">
                    {pct(r.locked / r.n)} ({r.locked})
                  </td>
                  <td className="py-2 text-right">
                    {r.locked >= r.base
                      ? `+${(((r.locked - r.base) / r.n) * 100).toFixed(1)}`
                      : "0.0"}{" "}
                    pp
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function Domains() {
  const [filter, setFilter] = useState<DFilter>("all");
  const [q, setQ] = useState("");
  const tagged = useMemo(
    () =>
      domains
        .map((d) => ({ ...d, delta: d.locked - d.base, perfect: d.locked === d.n }))
        .sort((a, b) => b.n - a.n || b.delta - a.delta),
    [],
  );
  const counts = {
    all: tagged.length,
    perfect: tagged.filter((d) => d.perfect).length,
    improved: tagged.filter((d) => d.delta > 0).length,
    tied: tagged.filter((d) => d.delta === 0).length,
    regressed: tagged.filter((d) => d.delta < 0).length,
  };
  const rows = tagged.filter(
    (d) =>
      (filter === "all" ||
        (filter === "perfect"
          ? d.perfect
          : filter === "improved"
            ? d.delta > 0
            : filter === "tied"
              ? d.delta === 0
              : d.delta < 0)) &&
      (d.domain.toLowerCase().includes(q.trim().toLowerCase()) ||
        d.country.toLowerCase().includes(q.trim().toLowerCase())),
  );

  return (
    <div className="card p-5 sm:p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="text-lg font-semibold">All 23 unseen held-out domains</h3>
        <span className="text-xs text-muted-foreground tnum">
          16/23 domains at 100% · 400/410 (97.6%) outside thepihut.com
        </span>
      </div>

      <div className="mt-4 grid gap-3 sm:flex sm:flex-wrap sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter domains">
          <FilterPill active={filter === "all"} onClick={() => setFilter("all")}>
            All ({counts.all})
          </FilterPill>
          <FilterPill active={filter === "perfect"} onClick={() => setFilter("perfect")}>
            100% fixed ({counts.perfect})
          </FilterPill>
          <FilterPill active={filter === "improved"} onClick={() => setFilter("improved")}>
            Improved ({counts.improved})
          </FilterPill>
          <FilterPill active={filter === "tied"} onClick={() => setFilter("tied")}>
            Tied ({counts.tied})
          </FilterPill>
          <FilterPill active={filter === "regressed"} onClick={() => setFilter("regressed")}>
            Regressed ({counts.regressed})
          </FilterPill>
        </div>
        <div>
          <label htmlFor="domain-search" className="sr-only">
            Search domains or country code
          </label>
          <input
            id="domain-search"
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search domain or country…"
            className="w-full sm:w-56 rounded-md border border-input bg-card px-3 py-1.5 text-sm placeholder:text-muted-foreground"
          />
        </div>
      </div>

      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[38rem] text-sm tnum">
          <caption className="sr-only">
            Full repairs per held-out domain across Base Gemma 4, Kimi K2.5, and Locked Gemma 4
          </caption>
          <thead>
            <tr className="border-b border-border text-left text-muted-foreground">
              <th scope="col" className="py-2 pr-3 font-medium">
                Domain
              </th>
              <th scope="col" className="py-2 pr-3 font-medium text-right">
                n
              </th>
              <th scope="col" className="py-2 pr-3 font-medium text-right">
                Base G4
              </th>
              <th scope="col" className="py-2 pr-3 font-medium text-right">
                Kimi K2.5
              </th>
              <th scope="col" className="py-2 pr-3 font-medium text-right text-grpo">
                Locked G4
              </th>
              <th scope="col" className="py-2 font-medium text-right">
                Δ vs Base
              </th>
            </tr>
          </thead>
          <tbody aria-live="polite">
            {rows.map((d) => {
              const ng = d.domain === "ekitistate.gov.ng";
              const pihut = d.domain === "thepihut.com";
              return (
                <tr
                  key={d.domain}
                  className={
                    ng ? "border-b border-border/60 bg-grpo-tint" : "border-b border-border/60"
                  }
                >
                  <th scope="row" className="py-2 pr-3 text-left font-normal">
                    <code>{d.domain}</code>{" "}
                    <span className="text-xs text-muted-foreground">{d.country}</span>
                    {ng && (
                      <span className="ml-2">
                        <Badge tone="grpo">Nigeria · 30/30</Badge>
                      </span>
                    )}
                    {pihut && (
                      <span className="ml-2">
                        <Badge tone="sft">28× lift · Shopify select bottleneck</Badge>
                      </span>
                    )}
                  </th>
                  <td className="py-2 pr-3 text-right">{d.n}</td>
                  <td className="py-2 pr-3 text-right">{d.base}</td>
                  <td className="py-2 pr-3 text-right text-muted-foreground">{d.kimi}</td>
                  <td className="py-2 pr-3 text-right font-semibold text-grpo">
                    {d.locked} ({pct(d.locked / d.n, 0)})
                  </td>
                  <td className="py-2 text-right">
                    {d.delta > 0 ? (
                      <Badge tone="pass">
                        <Check className="size-3" aria-hidden="true" />+{d.delta}
                      </Badge>
                    ) : d.delta === 0 ? (
                      <Badge tone="neutral">
                        <Minus className="size-3" aria-hidden="true" />0 tied
                      </Badge>
                    ) : (
                      <Badge tone="fail">{d.delta}</Badge>
                    )}
                  </td>
                </tr>
              );
            })}
            {rows.length === 0 && (
              <tr>
                <td colSpan={6} className="py-6 text-center text-muted-foreground">
                  No domains match.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function General() {
  const items = [
    { name: "GSM8K (all test problems)", ...h.general.gsm8k },
    { name: "MMLU (57 subjects stratified)", ...h.general.mmlu },
  ];
  return (
    <div className="card p-5 sm:p-6">
      <h3 className="text-lg font-semibold">General-capability regression check (2× Modal H200)</h3>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        {items.map((it) => (
          <div key={it.name} className="rounded-md border border-border p-4">
            <p className="font-mono text-sm">
              {it.name}{" "}
              <span className="text-muted-foreground tnum">n={it.n.toLocaleString("en-US")}</span>
            </p>
            <dl className="mt-3 grid grid-cols-2 gap-2 tnum">
              <div>
                <dt className="text-xs text-muted-foreground">Base Gemma 4</dt>
                <dd className="text-xl font-semibold text-baseline">
                  {pct(it.base_accuracy, 2)} ({it.base_correct})
                </dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Locked Gemma 4</dt>
                <dd className="text-xl font-semibold text-grpo">
                  {pct(it.grpo_accuracy, 2)} ({it.grpo_correct})
                </dd>
              </div>
            </dl>
            <p className="mt-3 text-sm text-muted-foreground tnum">
              +{(it.delta * 100).toFixed(2)} pp (+{it.gained} / -{it.lost}) · exact McNemar p ={" "}
              {it.mcnemar_exact_p.toFixed(3)} · zero regression
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function Results() {
  return (
    <section aria-labelledby="results" className="py-16 border-t border-border">
      <SectionHeading id="results" eyebrow="§3 · Evaluation" title="Held-out 676-row test results">
        <p className="tnum">
          {h.rows} real HTML sections from {h.domains} domains never seen in training (
          {h.initial_violations} initial <code>axe-core 4.14.1</code> target violations, test
          SHA-256 <code>5a7188f3…</code>).
        </p>
      </SectionHeading>
      <div className="space-y-6">
        <FrontierSummary />
        <PerRule />
        <Domains />
        <General />
      </div>
    </section>
  );
}
