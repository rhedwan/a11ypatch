import { ArrowDown, ExternalLink, Play } from "lucide-react";
import { headline as h, meta, problemStats as p } from "@/data/results";
import { Badge } from "./ui";

function WebProblemDonut() {
  const r = 44;
  const c = 2 * Math.PI * r;
  const filled = (p.webaimFailPct / 100) * c;

  return (
    <div className="card flex flex-col justify-between p-5">
      <div>
        <p className="text-xs font-medium text-muted-foreground">01 · The web problem</p>
        <h2 className="mt-1 text-base font-semibold text-foreground">
          Almost every homepage fails WCAG
        </h2>
      </div>

      <div className="my-4 flex items-center gap-4">
        <svg
          viewBox="0 0 116 116"
          className="size-24 shrink-0"
          role="img"
          aria-label="Donut chart: 95.9 percent of top one million homepages fail WCAG accessibility checks"
        >
          <circle cx="58" cy="58" r={r} fill="none" stroke="var(--muted)" strokeWidth="12" />
          <circle
            cx="58"
            cy="58"
            r={r}
            fill="none"
            stroke="var(--fail)"
            strokeWidth="12"
            strokeLinecap="round"
            strokeDasharray={`${filled.toFixed(1)} ${c.toFixed(1)}`}
            transform="rotate(-90 58 58)"
          />
          <text
            x="58"
            y="55"
            textAnchor="middle"
            className="fill-foreground text-[19px] font-bold tnum"
          >
            {p.webaimFailPct}%
          </text>
          <text x="58" y="71" textAnchor="middle" className="fill-muted-foreground text-[10px]">
            fail checks
          </text>
        </svg>

        <dl className="space-y-2 text-xs tnum">
          <div>
            <dt className="text-muted-foreground">Average errors per page</dt>
            <dd className="text-lg font-semibold text-foreground">
              {p.webaimErrorsPerPage}{" "}
              <span className="text-xs font-medium text-fail">+{p.webaimYoYIncreasePct}% YoY</span>
            </dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Prior frontier LLM study ({p.paperArxivId})</dt>
            <dd className="font-medium text-foreground">
              &lt;{p.paperFullFixUnderPct}% fixed · ~{p.paperStructureDriftPct}% broke tags
            </dd>
          </div>
        </dl>
      </div>

      <p className="text-xs text-muted-foreground">
        Source:{" "}
        <a
          href={p.webaimSourceUrl}
          target="_blank"
          rel="noreferrer"
          className="underline underline-offset-4 hover:text-foreground"
        >
          WebAIM Million 2026
        </a>{" "}
        and {p.paperArxivId}.
      </p>
    </div>
  );
}

function StructureBreakCard() {
  const kimiPct = (h.kimi_structure_failures / h.rows) * 100;
  const basePct = (h.base_structure_failures / h.rows) * 100;
  const lockedPct = (h.locked_structure_failures / h.rows) * 100;
  const rows = [
    { label: "Kimi K2.5", pct: kimiPct, count: h.kimi_structure_failures, color: "var(--fail)" },
    { label: "Base Gemma 4", pct: basePct, count: h.base_structure_failures, color: "var(--base)" },
    {
      label: "A11yPatch G4",
      pct: lockedPct,
      count: h.locked_structure_failures,
      color: "var(--grpo)",
    },
  ];

  return (
    <div className="card flex flex-col justify-between p-5">
      <div>
        <p className="text-xs font-medium text-muted-foreground">02 · Why prompted LLMs fail</p>
        <h2 className="mt-1 text-base font-semibold text-foreground">
          HTML structure breaks (lower is better)
        </h2>
      </div>

      <svg
        viewBox="0 0 320 122"
        className="my-4 w-full"
        role="img"
        aria-label="Horizontal bar chart of HTML structure breaks on 676 test sections: Kimi K2.5 61.4 percent, Base Gemma 4 57.8 percent, A11yPatch Gemma 4 20.7 percent"
      >
        {rows.map((row, idx) => {
          const y = 8 + idx * 38;
          return (
            <g key={row.label} transform={`translate(0, ${y})`}>
              <text x="0" y="13" className="fill-foreground text-[11px] font-medium">
                {row.label}
              </text>
              <text
                x="320"
                y="13"
                textAnchor="end"
                className="fill-muted-foreground text-[11px] tnum"
              >
                {row.count}/{h.rows} ({row.pct.toFixed(1)}%)
              </text>
              <rect x="0" y="19" width="320" height="10" rx="5" fill="var(--muted)" />
              <rect
                x="0"
                y="19"
                width={(row.pct / 100) * 320}
                height="10"
                rx="5"
                fill={row.color}
              />
            </g>
          );
        })}
      </svg>

      <p className="text-xs text-muted-foreground">
        Prompted models rewrite tags and break pages. Browser RL cuts breaks by 66.3%.
      </p>
    </div>
  );
}

function AccuracyLiftCard() {
  const kimiPct = (h.kimi_full_fixes / h.rows) * 100;
  const basePct = (h.base_full_fixes / h.rows) * 100;
  const lockedPct = (h.locked_full_fixes / h.rows) * 100;
  const pass4Pct = h.sampled_temp1.locked_pass4 * 100;
  const rows = [
    {
      label: `Kimi K2.5 ($${h.cost_per_1k.kimi_openrouter.toFixed(2)}/1k)`,
      pct: kimiPct,
      color: "var(--sft)",
    },
    {
      label: `Base G4 ($${h.cost_per_1k.gemma4_greedy_h200.toFixed(2)}/1k)`,
      pct: basePct,
      color: "var(--base)",
    },
    {
      label: `A11yPatch G4 ($${h.cost_per_1k.gemma4_greedy_h200.toFixed(2)}/1k)`,
      pct: lockedPct,
      color: "var(--grpo)",
    },
    { label: "A11yPatch G4 (pass@4)", pct: pass4Pct, color: "var(--pass)" },
  ];

  return (
    <div className="card flex flex-col justify-between p-5">
      <div>
        <p className="text-xs font-medium text-muted-foreground">03 · Held-out test result</p>
        <h2 className="mt-1 text-base font-semibold text-foreground">
          Full repairs across 676 unseen sections
        </h2>
      </div>

      <svg
        viewBox="0 0 320 132"
        className="my-3 w-full"
        role="img"
        aria-label="Horizontal bar chart of full repair rates on 676 test sections: Kimi K2.5 37.1 percent, Base Gemma 4 37.9 percent, A11yPatch Gemma 4 75.7 percent, and pass at 4 93.0 percent"
      >
        {rows.map((row, idx) => {
          const y = 4 + idx * 32;
          return (
            <g key={row.label} transform={`translate(0, ${y})`}>
              <text x="0" y="11" className="fill-foreground text-[11px] font-medium">
                {row.label}
              </text>
              <text
                x="320"
                y="11"
                textAnchor="end"
                className="fill-foreground text-[11px] font-semibold tnum"
              >
                {row.pct.toFixed(1)}%
              </text>
              <rect x="0" y="16" width="320" height="8" rx="4" fill="var(--muted)" />
              <rect x="0" y="16" width={(row.pct / 100) * 320} height="8" rx="4" fill={row.color} />
            </g>
          );
        })}
      </svg>

      <p className="text-xs text-muted-foreground">
        Hits 97.6% (400/410) across 22 unseen domains outside one Shopify store.
      </p>
    </div>
  );
}

export function Hero() {
  const baseRate = (h.base_full_fixes / h.rows) * 100;
  const lockedRate = (h.locked_full_fixes / h.rows) * 100;
  const kimiRate = (h.kimi_full_fixes / h.rows) * 100;
  const gsm = h.general.gsm8k;
  const mmlu = h.general.mmlu;

  const links = [
    { href: meta.links.model, label: "Model (HF)" },
    { href: meta.links.dataset, label: "Dataset (HF)" },
    { href: meta.links.halo_fork, label: "Halo Repo" },
    { href: meta.links.lovable_repo, label: "Lovable Repo" },
  ];

  return (
    <section aria-labelledby="title" className="pb-14">
      <ul className="flex flex-wrap gap-2" aria-label="Submission metadata">
        {[
          "White Circle Halo Competition",
          `Track: ${meta.track}`,
          "Gemma 4 26B-A4B (4B active)",
          meta.team_lead,
        ].map((t) => (
          <li
            key={t}
            className="rounded-full border border-border bg-card px-3 py-1 text-xs font-medium text-muted-foreground"
          >
            {t}
          </li>
        ))}
      </ul>

      <h1 id="title" className="mt-5 max-w-[26ch] text-[2rem] sm:text-[2.5rem] text-foreground">
        A11yPatch fixes broken HTML accessibility with Gemma 4
      </h1>

      <p className="prose-w mt-4 text-muted-foreground">
        Most public websites fail WCAG (web accessibility rules). A11yPatch trains{" "}
        <code className="text-sm text-foreground">{meta.base}</code> with Halo and real Chromium
        checks so it repairs HTML without breaking page structure.
      </p>

      <nav
        aria-label="Project links"
        className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm font-medium"
      >
        <a
          href="#playground"
          className="inline-flex items-center gap-1.5 rounded-md bg-foreground px-3.5 py-2 text-background hover:bg-foreground/90"
        >
          <Play className="size-3.5" aria-hidden="true" /> Try Live Gemma 4 Demo
        </a>
        {links.map((l) => (
          <a
            key={l.href}
            href={l.href}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 text-foreground underline underline-offset-4"
          >
            {l.label} <ExternalLink className="size-3.5" aria-hidden="true" />
            <span className="sr-only">(opens in new tab)</span>
          </a>
        ))}
        <a
          href="#results"
          className="inline-flex items-center gap-1 text-foreground underline underline-offset-4"
        >
          Charts <ArrowDown className="size-3.5" aria-hidden="true" />
        </a>
      </nav>

      <div className="mt-8 grid gap-4 lg:grid-cols-3">
        <WebProblemDonut />
        <StructureBreakCard />
        <AccuracyLiftCard />
      </div>

      <dl className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="card p-4">
          <dt className="text-xs text-muted-foreground">Held-out full repairs</dt>
          <dd className="mt-1.5 flex items-baseline gap-1.5 tnum">
            <span className="text-sm text-muted-foreground line-through">
              {baseRate.toFixed(1)}%
            </span>
            <span aria-hidden="true" className="text-muted-foreground">
              →
            </span>
            <span className="text-2xl font-semibold text-grpo">{lockedRate.toFixed(1)}%</span>
          </dd>
          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            <Badge tone="pass">
              +{h.gained_vs_base} / -{h.lost_vs_base}
            </Badge>
            <span className="text-xs text-muted-foreground tnum">p = {h.mcnemar_vs_base}</span>
          </div>
        </div>

        <div className="card p-4">
          <dt className="text-xs text-muted-foreground">vs Frontier Kimi K2.5</dt>
          <dd className="mt-1.5 flex items-baseline gap-1.5 tnum">
            <span className="text-sm text-muted-foreground line-through">
              {kimiRate.toFixed(1)}%
            </span>
            <span aria-hidden="true" className="text-muted-foreground">
              →
            </span>
            <span className="text-2xl font-semibold text-grpo">{lockedRate.toFixed(1)}%</span>
          </dd>
          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            <Badge tone="pass">
              +{h.gained_vs_kimi} / -{h.lost_vs_kimi}
            </Badge>
            <span className="text-xs text-muted-foreground tnum">p = {h.mcnemar_vs_kimi}</span>
          </div>
        </div>

        <div className="card p-4">
          <dt className="text-xs text-muted-foreground">Inference cost per 1k sections</dt>
          <dd className="mt-1.5 flex items-baseline gap-1.5 tnum">
            <span className="text-sm text-muted-foreground line-through">
              ${h.cost_per_1k.kimi_openrouter.toFixed(2)}
            </span>
            <span aria-hidden="true" className="text-muted-foreground">
              →
            </span>
            <span className="text-2xl font-semibold text-grpo">
              ${h.cost_per_1k.gemma4_greedy_h200.toFixed(2)}
            </span>
          </dd>
          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            <Badge tone="grpo">${h.cost_per_1k.gemma4_batched_h200.toFixed(2)} batched</Badge>
            <span className="text-xs text-muted-foreground">6.5x cheaper on H200</span>
          </div>
        </div>

        <div className="card p-4">
          <dt className="text-xs text-muted-foreground">General skills retained</dt>
          <dd className="mt-1.5 flex items-baseline gap-3 tnum">
            <span className="text-lg font-semibold text-grpo">
              {(gsm.grpo_accuracy * 100).toFixed(2)}%
            </span>
            <span className="text-xs text-muted-foreground">GSM8K</span>
            <span className="text-lg font-semibold text-grpo">
              {(mmlu.grpo_accuracy * 100).toFixed(2)}%
            </span>
            <span className="text-xs text-muted-foreground">MMLU</span>
          </dd>
          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            <Badge tone="pass">Zero drop</Badge>
            <span className="text-xs text-muted-foreground tnum">
              +{(gsm.delta * 100).toFixed(2)} / +{(mmlu.delta * 100).toFixed(2)} pp
            </span>
          </div>
        </div>
      </dl>
    </section>
  );
}
