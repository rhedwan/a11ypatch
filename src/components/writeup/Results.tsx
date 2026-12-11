import { useMemo, useState } from "react";
import { Check, Minus } from "lucide-react";
import { domains, headline as h, rules } from "@/data/results";
import { Badge, FilterPill, Segmented, SectionHeading, pct } from "./ui";

type View = "chart" | "table";
type DFilter = "all" | "perfect" | "improved" | "tied" | "regressed";

function HeadToHeadInfographic() {
  const [view, setView] = useState<View>("chart");

  const groups = [
    {
      label: "All 676 rows",
      kimi: (h.kimi_full_fixes / h.rows) * 100,
      base: (h.base_full_fixes / h.rows) * 100,
      locked: (h.locked_full_fixes / h.rows) * 100,
    },
    {
      label: "22 domains",
      kimi: (h.non_pihut_kimi / 410) * 100,
      base: (h.non_pihut_base / 410) * 100,
      locked: (h.non_pihut_locked / 410) * 100,
    },
    {
      label: "Macro avg",
      kimi: h.macro_domain_kimi * 100,
      base: h.macro_domain_base * 100,
      locked: h.macro_domain_locked * 100,
    },
  ];

  const tableRows = [
    {
      label: "All 676 held-out sections (greedy)",
      kimi: `${h.kimi_full_fixes}/676 (${pct(h.kimi_full_fixes / h.rows)})`,
      base: `${h.base_full_fixes}/676 (${pct(h.base_full_fixes / h.rows)})`,
      locked: `${h.locked_full_fixes}/676 (${pct(h.locked_full_fixes / h.rows)})`,
    },
    {
      label: "Mean M1 grade (0 to 1)",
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
      label: "Macro-domain average (23 domains)",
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
      label: "HTML structure breaks (lower is better)",
      kimi: `${h.kimi_structure_failures} (${pct(h.kimi_structure_failures / h.rows)})`,
      base: `${h.base_structure_failures} (${pct(h.base_structure_failures / h.rows)})`,
      locked: `${h.locked_structure_failures} (${pct(h.locked_structure_failures / h.rows)})`,
    },
    {
      label: "Empty-alt penalties (lower is better)",
      kimi: `${h.kimi_empty_alt}`,
      base: `${h.base_empty_alt}`,
      locked: `${h.locked_empty_alt}`,
    },
    {
      label: "4-sample pass@4 (temp=1.0)",
      kimi: "n/a",
      base: pct(h.sampled_temp1.base_pass4),
      locked: `${pct(h.sampled_temp1.locked_pass4)} (629/676)`,
    },
    {
      label: "Inference cost per 1,000 sections",
      kimi: `$${h.cost_per_1k.kimi_openrouter.toFixed(2)} (OpenRouter)`,
      base: `$${h.cost_per_1k.gemma4_greedy_h200.toFixed(2)} (H200)`,
      locked: `$${h.cost_per_1k.gemma4_greedy_h200.toFixed(2)} greedy / $${h.cost_per_1k.gemma4_batched_h200.toFixed(2)} in the 4x temp=1.0 run`,
    },
  ];

  const costMax = h.cost_per_1k.kimi_openrouter;

  return (
    <div className="card p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-semibold text-foreground">
            Frontier Kimi K2.5 vs Base and Locked Gemma 4
          </h3>
          <p className="mt-1 text-xs text-muted-foreground tnum">
            Paired vs Kimi: +{h.gained_vs_kimi} / -{h.lost_vs_kimi} (p = {h.mcnemar_vs_kimi}) ·
            Paired vs Base: +{h.gained_vs_base} / -{h.lost_vs_base} (p = {h.mcnemar_vs_base})
          </p>
        </div>
        <Segmented
          label="Head-to-head view"
          size="sm"
          value={view}
          onChange={setView}
          options={[
            { value: "chart", label: "Charts" },
            { value: "table", label: "Table" },
          ]}
        />
      </div>

      {view === "chart" ? (
        <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
          <div className="rounded-lg border border-border bg-background p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-medium text-foreground">Full repair rate (%)</p>
              <ul className="flex flex-wrap gap-3 text-[11px] text-muted-foreground">
                <li className="inline-flex items-center gap-1.5">
                  <span className="size-2.5 rounded-sm bg-sft" aria-hidden="true" /> Kimi K2.5
                </li>
                <li className="inline-flex items-center gap-1.5">
                  <span className="size-2.5 rounded-sm bg-baseline" aria-hidden="true" /> Base G4
                </li>
                <li className="inline-flex items-center gap-1.5">
                  <span className="size-2.5 rounded-sm bg-grpo" aria-hidden="true" /> Locked G4
                </li>
              </ul>
            </div>

            <svg
              viewBox="0 0 420 220"
              className="mt-3 w-full"
              role="img"
              aria-label="Grouped column chart comparing full repair rates for Kimi K2.5, Base Gemma 4, and Locked Gemma 4 across all 676 rows, 22 unseen domains, and macro-domain average"
            >
              {[0, 25, 50, 75, 100].map((tick) => {
                const y = 186 - (tick / 100) * 156;
                return (
                  <g key={tick}>
                    <line
                      x1="34"
                      x2="412"
                      y1={y}
                      y2={y}
                      stroke="var(--border)"
                      strokeDasharray={tick === 0 ? undefined : "3 3"}
                    />
                    <text
                      x="28"
                      y={y + 4}
                      textAnchor="end"
                      className="fill-muted-foreground text-[10px] tnum"
                    >
                      {tick}%
                    </text>
                  </g>
                );
              })}

              {groups.map((g, gi) => {
                const gx = 52 + gi * 124;
                const bars = [
                  { val: g.kimi, color: "var(--sft)" },
                  { val: g.base, color: "var(--base)" },
                  { val: g.locked, color: "var(--grpo)" },
                ];
                return (
                  <g key={g.label} transform={`translate(${gx}, 0)`}>
                    {bars.map((b, bi) => {
                      const bh = (b.val / 100) * 156;
                      const bx = bi * 30;
                      const by = 186 - bh;
                      return (
                        <g key={bi}>
                          <rect x={bx} y={by} width="24" height={bh} rx="4" fill={b.color} />
                          <text
                            x={bx + 12}
                            y={by - 5}
                            textAnchor="middle"
                            className={
                              bi === 2
                                ? "fill-grpo text-[10px] font-semibold tnum"
                                : "fill-muted-foreground text-[10px] tnum"
                            }
                          >
                            {b.val.toFixed(1)}
                          </text>
                        </g>
                      );
                    })}
                    <text
                      x="42"
                      y="206"
                      textAnchor="middle"
                      className="fill-foreground text-[11px] font-medium"
                    >
                      {g.label}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          <div className="flex flex-col gap-4">
            <div className="rounded-lg border border-border bg-background p-4">
              <p className="text-xs font-medium text-foreground">
                Failure counts on 676 rows (lower is better)
              </p>
              <svg
                viewBox="0 0 320 112"
                className="mt-2 w-full"
                role="img"
                aria-label="Failure reduction bars: structure breaks fall from 415 on Kimi K2.5 and 391 on Base Gemma 4 to 140 on Locked Gemma 4; empty alt penalties fall from 38 and 27 to 5"
              >
                <text x="0" y="13" className="fill-muted-foreground text-[10px] font-medium">
                  HTML structure breaks
                </text>
                {[
                  { name: "Kimi", v: h.kimi_structure_failures, c: "var(--sft)" },
                  { name: "Base", v: h.base_structure_failures, c: "var(--base)" },
                  { name: "Locked", v: h.locked_structure_failures, c: "var(--grpo)" },
                ].map((r, i) => {
                  const y = 20 + i * 16;
                  return (
                    <g key={r.name}>
                      <text x="0" y={y + 9} className="fill-muted-foreground text-[10px]">
                        {r.name}
                      </text>
                      <rect x="46" y={y} width="224" height="10" rx="4" fill="var(--muted)" />
                      <rect x="46" y={y} width={(r.v / 450) * 224} height="10" rx="4" fill={r.c} />
                      <text
                        x="320"
                        y={y + 9}
                        textAnchor="end"
                        className="fill-foreground text-[10px] font-medium tnum"
                      >
                        {r.v}
                      </text>
                    </g>
                  );
                })}

                <text x="0" y="84" className="fill-muted-foreground text-[10px] font-medium">
                  Empty-alt shortcuts (grade 0.60)
                </text>
                <text x="0" y="102" className="fill-foreground text-[11px] tnum">
                  Kimi <tspan className="fill-sft font-semibold">{h.kimi_empty_alt}</tspan> · Base{" "}
                  <tspan className="fill-baseline font-semibold">{h.base_empty_alt}</tspan> → Locked{" "}
                  <tspan className="fill-grpo font-semibold">{h.locked_empty_alt}</tspan>
                </text>
                <text
                  x="320"
                  y="102"
                  textAnchor="end"
                  className="fill-pass text-[11px] font-semibold tnum"
                >
                  -87% vs Kimi
                </text>
              </svg>
            </div>

            <div className="rounded-lg border border-border bg-background p-4">
              <p className="text-xs font-medium text-foreground">
                Cost per 1,000 sections (USD, lower is better)
              </p>
              <svg
                viewBox="0 0 320 82"
                className="mt-2 w-full"
                role="img"
                aria-label="Cost per 1000 sections: Kimi K2.5 on OpenRouter 1.36 dollars, Locked Gemma 4 H200 greedy 0.74 dollars, Locked Gemma 4 H200 in the 4-sample temperature 1.0 run 0.21 dollars"
              >
                {[
                  {
                    label: "Kimi K2.5 (OpenRouter)",
                    val: h.cost_per_1k.kimi_openrouter,
                    c: "var(--sft)",
                  },
                  {
                    label: "Locked G4 (H200 greedy)",
                    val: h.cost_per_1k.gemma4_greedy_h200,
                    c: "var(--grpo)",
                  },
                  {
                    label: "Locked G4 (4x temp=1.0 run)",
                    val: h.cost_per_1k.gemma4_batched_h200,
                    c: "var(--pass)",
                  },
                ].map((r, i) => {
                  const y = 4 + i * 26;
                  return (
                    <g key={r.label} transform={`translate(0, ${y})`}>
                      <text x="0" y="10" className="fill-foreground text-[10px]">
                        {r.label}
                      </text>
                      <text
                        x="320"
                        y="10"
                        textAnchor="end"
                        className="fill-foreground text-[10px] font-semibold tnum"
                      >
                        ${r.val.toFixed(2)}
                      </text>
                      <rect x="0" y="14" width="320" height="7" rx="3.5" fill="var(--muted)" />
                      <rect
                        x="0"
                        y="14"
                        width={(r.val / costMax) * 320}
                        height="7"
                        rx="3.5"
                        fill={r.c}
                      />
                    </g>
                  );
                })}
              </svg>
            </div>
          </div>
        </div>
      ) : (
        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[40rem] text-sm tnum">
            <caption className="sr-only">
              Comparison of Frontier Kimi K2.5, Base Gemma 4, and Locked Gemma 4 on 676 held-out
              sections
            </caption>
            <thead>
              <tr className="border-b border-border text-left text-muted-foreground">
                <th scope="col" className="py-2 pr-3 font-medium">
                  Metric
                </th>
                <th scope="col" className="py-2 pr-3 font-medium text-right">
                  Kimi K2.5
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
              {tableRows.map((r) => (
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
      )}
    </div>
  );
}

function PerRuleDumbbell() {
  const [view, setView] = useState<View>("chart");
  const [showKimi, setShowKimi] = useState(true);
  const rowH = 38;
  const chartX = 195;
  const chartW = 435;
  const svgH = 26 + rules.length * rowH + 22;

  return (
    <div className="card p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-lg font-semibold text-foreground">
          Full repairs by WCAG rule (676 sections)
        </h3>
        <div className="flex flex-wrap items-center gap-3">
          <label className="inline-flex items-center gap-2 text-xs text-muted-foreground">
            <input
              type="checkbox"
              checked={showKimi}
              onChange={(e) => setShowKimi(e.target.checked)}
              className="size-3.5 accent-[var(--sft)]"
            />
            Show Kimi K2.5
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

      <ul className="mt-3 flex flex-wrap gap-4 text-xs text-muted-foreground" aria-label="Legend">
        <li className="inline-flex items-center gap-1.5">
          <span
            className="size-2.5 rounded-full border-2 border-baseline bg-card"
            aria-hidden="true"
          />
          Base Gemma 4
        </li>
        {showKimi && (
          <li className="inline-flex items-center gap-1.5">
            <span className="size-2.5 rotate-45 bg-sft" aria-hidden="true" />
            Kimi K2.5
          </li>
        )}
        <li className="inline-flex items-center gap-1.5">
          <span className="size-2.5 rounded-full bg-grpo" aria-hidden="true" />
          Locked Gemma 4
        </li>
      </ul>

      {view === "chart" ? (
        <div className="mt-4 overflow-x-auto">
          <svg
            viewBox={`0 0 760 ${svgH}`}
            className="w-full min-w-[36rem]"
            role="img"
            aria-label="Dumbbell chart of per-rule repair rates comparing Base Gemma 4, Kimi K2.5, and Locked Gemma 4 across seven WCAG rules"
          >
            {[0, 0.25, 0.5, 0.75, 1].map((t) => {
              const x = chartX + t * chartW;
              return (
                <g key={t}>
                  <line
                    x1={x}
                    x2={x}
                    y1="14"
                    y2={svgH - 24}
                    stroke="var(--border)"
                    strokeDasharray={t === 0 || t === 1 ? undefined : "3 3"}
                  />
                  <text
                    x={x}
                    y={svgH - 8}
                    textAnchor="middle"
                    className="fill-muted-foreground text-[10px] tnum"
                  >
                    {Math.round(t * 100)}%
                  </text>
                </g>
              );
            })}

            {rules.map((r, i) => {
              const y = 30 + i * rowH;
              const bx = chartX + (r.base / r.n) * chartW;
              const kx = chartX + (r.kimi / r.n) * chartW;
              const gx = chartX + (r.locked / r.n) * chartW;
              const deltaPp = ((r.locked - r.base) / r.n) * 100;
              return (
                <g key={r.rule}>
                  <text x="0" y={y + 4} className="fill-foreground font-mono text-[12px]">
                    {r.rule}
                  </text>
                  <text
                    x="182"
                    y={y + 4}
                    textAnchor="end"
                    className="fill-muted-foreground text-[11px] tnum"
                  >
                    n={r.n}
                  </text>
                  <line
                    x1={chartX}
                    x2={chartX + chartW}
                    y1={y}
                    y2={y}
                    stroke="var(--border)"
                    strokeWidth="1"
                  />
                  <line
                    x1={Math.min(bx, gx)}
                    x2={Math.max(bx, gx)}
                    y1={y}
                    y2={y}
                    stroke="var(--grpo)"
                    strokeOpacity="0.45"
                    strokeWidth="4"
                    strokeLinecap="round"
                  />
                  {showKimi && (
                    <rect
                      x={kx - 4.5}
                      y={y - 4.5}
                      width="9"
                      height="9"
                      fill="var(--sft)"
                      transform={`rotate(45 ${kx} ${y})`}
                    >
                      <title>{`Kimi K2.5: ${r.kimi}/${r.n} (${pct(r.kimi / r.n)})`}</title>
                    </rect>
                  )}
                  <circle
                    cx={bx}
                    cy={y}
                    r="5.5"
                    fill="var(--card)"
                    stroke="var(--base)"
                    strokeWidth="2.2"
                  >
                    <title>{`Base Gemma 4: ${r.base}/${r.n} (${pct(r.base / r.n)})`}</title>
                  </circle>
                  <circle cx={gx} cy={y} r="5.5" fill="var(--grpo)">
                    <title>{`Locked Gemma 4: ${r.locked}/${r.n} (${pct(r.locked / r.n)})`}</title>
                  </circle>
                  <text
                    x="756"
                    y={y + 4}
                    textAnchor="end"
                    className="fill-grpo text-[12px] font-semibold tnum"
                  >
                    {r.locked}/{r.n} {deltaPp > 0 ? `(+${deltaPp.toFixed(0)} pp)` : ""}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      ) : (
        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[36rem] text-sm tnum">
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
                  Base G4
                </th>
                {showKimi && (
                  <th scope="col" className="py-2 pr-3 font-medium text-right">
                    Kimi K2.5
                  </th>
                )}
                <th scope="col" className="py-2 pr-3 font-medium text-right text-grpo">
                  Locked G4
                </th>
                <th scope="col" className="py-2 font-medium text-right">
                  Gain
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
                    +{(((r.locked - r.base) / r.n) * 100).toFixed(1)} pp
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

function DomainsInfographic() {
  const [view, setView] = useState<View>("chart");
  const [filter, setFilter] = useState<DFilter>("all");
  const [q, setQ] = useState("");

  const tagged = useMemo(
    () =>
      domains
        .map((d) => ({ ...d, delta: d.locked - d.base, perfect: d.locked === d.n }))
        .sort((a, b) => b.locked / b.n - a.locked / a.n || b.n - a.n),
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
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-semibold text-foreground">All 23 unseen test domains</h3>
          <p className="mt-0.5 text-xs text-muted-foreground tnum">
            16 of 23 domains reached 100% · 400 of 410 (97.6%) outside thepihut.com · Vertical tick
            marks Base Gemma 4
          </p>
        </div>
        <Segmented
          label="Domain view"
          size="sm"
          value={view}
          onChange={setView}
          options={[
            { value: "chart", label: "Visual" },
            { value: "table", label: "Table" },
          ]}
        />
      </div>

      <div className="mt-4 grid gap-3 sm:flex sm:flex-wrap sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter domains">
          <FilterPill active={filter === "all"} onClick={() => setFilter("all")}>
            All ({counts.all})
          </FilterPill>
          <FilterPill active={filter === "perfect"} onClick={() => setFilter("perfect")}>
            100% ({counts.perfect})
          </FilterPill>
          <FilterPill active={filter === "improved"} onClick={() => setFilter("improved")}>
            Improved ({counts.improved})
          </FilterPill>
          <FilterPill active={filter === "regressed"} onClick={() => setFilter("regressed")}>
            Regressed ({counts.regressed})
          </FilterPill>
        </div>
        <div>
          <label htmlFor="domain-search" className="sr-only">
            Search domain or country code
          </label>
          <input
            id="domain-search"
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search domain or country"
            className="w-full sm:w-52 rounded-md border border-input bg-card px-3 py-1.5 text-sm placeholder:text-muted-foreground"
          />
        </div>
      </div>

      {view === "chart" ? (
        <ul
          className="mt-5 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3"
          aria-live="polite"
          aria-label="Unseen domains repair rates"
        >
          {rows.map((d) => {
            const lockedPct = (d.locked / d.n) * 100;
            const basePct = (d.base / d.n) * 100;
            const ng = d.domain === "ekitistate.gov.ng";
            return (
              <li
                key={d.domain}
                className={
                  ng
                    ? "rounded-lg border border-grpo/40 bg-grpo-tint/60 p-3"
                    : "rounded-lg border border-border bg-background p-3"
                }
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="truncate font-mono font-medium text-foreground">
                    {d.domain} <span className="font-sans text-muted-foreground">{d.country}</span>
                  </span>
                  <span className="shrink-0 font-mono font-semibold tnum text-foreground">
                    {d.locked}/{d.n}
                  </span>
                </div>
                <div className="relative mt-2 h-2.5 w-full rounded-full bg-muted">
                  <div
                    className={
                      d.delta < 0
                        ? "h-full rounded-full bg-fail"
                        : d.perfect
                          ? "h-full rounded-full bg-pass"
                          : "h-full rounded-full bg-grpo"
                    }
                    style={{ width: `${lockedPct}%` }}
                  />
                  <div
                    className="absolute -top-0.5 h-3.5 w-0.5 rounded bg-foreground/75"
                    style={{ left: `calc(${basePct}% - 1px)` }}
                    title={`Base Gemma 4: ${d.base}/${d.n} (${basePct.toFixed(0)}%)`}
                  />
                </div>
                <div className="mt-1.5 flex items-center justify-between text-[11px] text-muted-foreground tnum">
                  <span>
                    Base {d.base} · Kimi {d.kimi}
                  </span>
                  {d.delta > 0 ? (
                    <span className="font-semibold text-pass">+{d.delta}</span>
                  ) : d.delta === 0 ? (
                    <span>0</span>
                  ) : (
                    <span className="font-semibold text-fail">{d.delta}</span>
                  )}
                </div>
              </li>
            );
          })}
          {rows.length === 0 && (
            <li className="col-span-full py-6 text-center text-sm text-muted-foreground">
              No domains match.
            </li>
          )}
        </ul>
      ) : (
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[36rem] text-sm tnum">
            <caption className="sr-only">
              Full repairs per held-out domain for Base Gemma 4, Kimi K2.5, and Locked Gemma 4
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
                  Gain
                </th>
              </tr>
            </thead>
            <tbody aria-live="polite">
              {rows.map((d) => (
                <tr key={d.domain} className="border-b border-border/60 last:border-0">
                  <th scope="row" className="py-2 pr-3 text-left font-normal">
                    <code>{d.domain}</code>{" "}
                    <span className="text-xs text-muted-foreground">{d.country}</span>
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
                        <Minus className="size-3" aria-hidden="true" />0
                      </Badge>
                    ) : (
                      <Badge tone="fail">{d.delta}</Badge>
                    )}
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

function GeneralSkillsChart() {
  const items = [
    { name: "GSM8K (1,319 math problems)", ...h.general.gsm8k },
    { name: "MMLU (570 stratified, 57 subjects)", ...h.general.mmlu },
  ];

  return (
    <div className="card p-5 sm:p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="text-lg font-semibold text-foreground">
          General capability checks (zero forgetting)
        </h3>
        <Badge tone="pass">No regression on GSM8K or MMLU</Badge>
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        {items.map((it) => {
          const basePct = it.base_accuracy * 100;
          const lockedPct = it.grpo_accuracy * 100;
          return (
            <div key={it.name} className="rounded-lg border border-border bg-background p-4">
              <div className="flex items-baseline justify-between gap-2">
                <p className="text-sm font-medium text-foreground">{it.name}</p>
                <span className="font-mono text-xs text-pass tnum">
                  +{(it.delta * 100).toFixed(2)} pp (p = {it.mcnemar_exact_p.toFixed(3)})
                </span>
              </div>

              <svg
                viewBox="0 0 320 66"
                className="mt-3 w-full"
                role="img"
                aria-label={`${it.name}: Base Gemma 4 ${basePct.toFixed(2)} percent, Locked Gemma 4 ${lockedPct.toFixed(2)} percent`}
              >
                <text x="0" y="13" className="fill-muted-foreground text-[11px]">
                  Base Gemma 4
                </text>
                <text
                  x="320"
                  y="13"
                  textAnchor="end"
                  className="fill-baseline text-[11px] font-semibold tnum"
                >
                  {basePct.toFixed(2)}% ({it.base_correct}/{it.n})
                </text>
                <rect x="0" y="18" width="320" height="8" rx="4" fill="var(--muted)" />
                <rect
                  x="0"
                  y="18"
                  width={(basePct / 100) * 320}
                  height="8"
                  rx="4"
                  fill="var(--base)"
                />

                <text x="0" y="45" className="fill-foreground text-[11px] font-medium">
                  Locked Gemma 4
                </text>
                <text
                  x="320"
                  y="45"
                  textAnchor="end"
                  className="fill-grpo text-[11px] font-semibold tnum"
                >
                  {lockedPct.toFixed(2)}% ({it.grpo_correct}/{it.n})
                </text>
                <rect x="0" y="50" width="320" height="8" rx="4" fill="var(--muted)" />
                <rect
                  x="0"
                  y="50"
                  width={(lockedPct / 100) * 320}
                  height="8"
                  rx="4"
                  fill="var(--grpo)"
                />
              </svg>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function Results() {
  return (
    <section aria-labelledby="results" className="py-14 border-t border-border">
      <SectionHeading
        id="results"
        eyebrow="04 · Test Results"
        title="676 held-out sections across 23 unseen domains"
      >
        <p className="tnum">
          Every test domain stayed out of training ({h.initial_violations} initial{" "}
          <code>axe-core {h.rows ? "4.14.1" : ""}</code> violations). All models ran with greedy
          decoding.
        </p>
      </SectionHeading>
      <div className="space-y-5">
        <HeadToHeadInfographic />
        <PerRuleDumbbell />
        <DomainsInfographic />
        <GeneralSkillsChart />
      </div>
    </section>
  );
}
