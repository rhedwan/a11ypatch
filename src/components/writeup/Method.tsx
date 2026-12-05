import { useState } from "react";
import { ArrowRight, ExternalLink } from "lucide-react";
import { ablations, corpusStats as c, meta, templateParityStats as tp } from "@/data/results";
import { Badge, Segmented, SectionHeading } from "./ui";

const stages = [
  {
    n: "01",
    title: "Scrape web",
    stat: `${c.pages} pages`,
    sub: `${c.domains} domains · ${c.countries} countries`,
    detail: "Firecrawl Local 0.1.1 collected real broken HTML sections.",
  },
  {
    n: "02",
    title: "Verify in Chromium",
    stat: "axe-core 4.14.1",
    sub: "+ html5lib DOM check",
    detail: "Visible text, links, images, and form controls must stay intact.",
  },
  {
    n: "03",
    title: "Stage-1 ReST-SFT",
    stat: `${c.stage1VerifiedRows.toLocaleString("en-US")} fixes`,
    sub: `${c.stage1WallSec}s on 1x H200`,
    detail: "Halo SFT on grade 1.0 fixes lifted train pass@8 to 94.3%.",
  },
  {
    n: "04",
    title: "Stage-2 GRPO",
    stat: `${c.stage2Groups} groups`,
    sub: `${c.stage2Steps} steps · LoRA r=64`,
    detail: "Fresh on-policy Halo GRPO cut validation structure breaks to 3.",
  },
];

export function Method() {
  const [abView, setAbView] = useState<"chart" | "table">("chart");

  const trainPct = (c.trainRows / c.sectionsTotal) * 100;
  const valPct = (c.valRows / c.sectionsTotal) * 100;
  const testPct = (c.testRows / c.sectionsTotal) * 100;

  const plotTop = 36;
  const plotBottom = 204;
  const plotH = plotBottom - plotTop;
  const ceilingY = plotBottom - (c.valParseableCeiling / c.valRows) * plotH;

  return (
    <section aria-labelledby="method" className="py-14 border-t border-border">
      <SectionHeading id="method" eyebrow="05 · How It Works" title="Two-stage browser RL pipeline">
        <p>
          Offline Chromium grades every candidate HTML edit. Two training stages fix structure
          breaks that single-stage RL did not escape.
        </p>
      </SectionHeading>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {stages.map((s, idx) => (
          <div key={s.n} className="relative flex items-stretch">
            <div className="card flex w-full flex-col p-4">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs text-muted-foreground">{s.n}</span>
                <span className="font-mono text-xs font-semibold text-grpo tnum">{s.stat}</span>
              </div>
              <h3 className="mt-1.5 text-base font-semibold text-foreground">{s.title}</h3>
              <p className="mt-1 text-xs text-muted-foreground">{s.detail}</p>
              <p className="mt-auto pt-3 font-mono text-[11px] text-muted-foreground tnum">
                {s.sub}
              </p>
            </div>
            {idx < stages.length - 1 && (
              <ArrowRight
                className="pointer-events-none absolute -right-2.5 top-1/2 z-10 hidden size-4 -translate-y-1/2 rounded-full bg-background text-muted-foreground lg:block"
                aria-hidden="true"
              />
            )}
          </div>
        ))}
      </div>

      <div className="card mt-4 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-medium text-foreground">
            Dataset split: {c.sectionsTotal.toLocaleString("en-US")} verified sections · zero domain
            overlap
          </span>
          <a
            href={meta.links.dataset}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 font-medium text-foreground underline underline-offset-4"
          >
            Browse dataset on Hugging Face <ExternalLink className="size-3" aria-hidden="true" />
          </a>
        </div>
        <div
          className="mt-2.5 flex h-3 w-full overflow-hidden rounded-full bg-muted"
          role="img"
          aria-label="Dataset split bar: 3,111 train sections, 91 validation sections, and 676 held-out test sections with zero domain overlap"
        >
          <div className="bg-grpo" style={{ width: `${trainPct}%` }} />
          <div className="bg-sft" style={{ width: `${valPct}%` }} />
          <div className="bg-baseline" style={{ width: `${testPct}%` }} />
        </div>
        <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-xs text-muted-foreground tnum">
          <span className="inline-flex items-center gap-1.5">
            <span className="size-2 rounded-full bg-grpo" aria-hidden="true" /> Train:{" "}
            {c.trainRows.toLocaleString("en-US")} (80.2%)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="size-2 rounded-full bg-sft" aria-hidden="true" /> Val: {c.valRows}{" "}
            (2.3%)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="size-2 rounded-full bg-baseline" aria-hidden="true" /> Held-out test:{" "}
            {c.testRows} (17.4%)
          </span>
        </div>
      </div>

      <div className="card mt-6 p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-semibold text-foreground">
              Validation ablation ladder (91 unseen sections)
            </h3>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Single-stage GRPO stalled at 70 to 73 because {c.zeroPassBasePrompts} train prompts
              had zero passing base outputs. Stage-1 SFT broke the plateau.
            </p>
          </div>
          <Segmented
            label="Ablation view"
            size="sm"
            value={abView}
            onChange={setAbView}
            options={[
              { value: "chart", label: "Chart" },
              { value: "table", label: "Table" },
            ]}
          />
        </div>

        {abView === "chart" ? (
          <div className="mt-5 overflow-x-auto">
            <svg
              viewBox="0 0 760 272"
              className="w-full min-w-[36rem]"
              role="img"
              aria-label="Column chart of six Gemma 4 validation runs out of 91 sections: Base 67, GRPO R1 72, GRPO R1b 70, GRPO R2 73, Stage 1 SFT 81, and Locked Stage 2 84 against an 87-row parseable ceiling"
            >
              {[0, 30, 60, 91].map((tick) => {
                const y = plotBottom - (tick / c.valRows) * plotH;
                return (
                  <g key={tick}>
                    <line
                      x1="40"
                      x2="744"
                      y1={y}
                      y2={y}
                      stroke="var(--border)"
                      strokeDasharray={tick === 0 ? undefined : "3 3"}
                    />
                    <text
                      x="32"
                      y={y + 4}
                      textAnchor="end"
                      className="fill-muted-foreground text-[10px] tnum"
                    >
                      {tick}
                    </text>
                  </g>
                );
              })}

              <line
                x1="40"
                x2="744"
                y1={ceilingY}
                y2={ceilingY}
                stroke="var(--foreground)"
                strokeOpacity="0.45"
                strokeWidth="1.5"
                strokeDasharray="5 4"
              />
              <text
                x="744"
                y={ceilingY - 6}
                textAnchor="end"
                className="fill-foreground text-[10px] font-medium tnum"
              >
                Parseable ceiling: 87/91 (4 broken raw inputs)
              </text>

              <rect
                x="166"
                y="48"
                width="330"
                height="160"
                rx="8"
                fill="var(--muted)"
                fillOpacity="0.45"
              />
              <text
                x="331"
                y="64"
                textAnchor="middle"
                className="fill-muted-foreground text-[10px] font-medium"
              >
                Single-stage GRPO plateau (70 to 73)
              </text>

              {ablations.map((run, i) => {
                const colW = 68;
                const cx = 96 + i * 114;
                const barH = (run.full_fixes / run.rows) * plotH;
                const barY = plotBottom - barH;
                const isLocked = run.id === "rsft_grpo_r1";
                const isStage1 = run.id === "rsft_r1";
                const fill = isLocked
                  ? "var(--grpo)"
                  : isStage1
                    ? "var(--pass)"
                    : run.id === "base"
                      ? "var(--base)"
                      : "var(--sft)";

                return (
                  <g key={run.id}>
                    <rect
                      x={cx - colW / 2}
                      y={barY}
                      width={colW}
                      height={barH}
                      rx="6"
                      fill={fill}
                      fillOpacity={isLocked || isStage1 ? 1 : 0.78}
                    />
                    <text
                      x={cx}
                      y={barY - 8}
                      textAnchor="middle"
                      className={
                        isLocked
                          ? "fill-grpo text-[13px] font-bold tnum"
                          : "fill-foreground text-[12px] font-semibold tnum"
                      }
                    >
                      {run.full_fixes}/91
                    </text>
                    <text
                      x={cx}
                      y={plotBottom + 18}
                      textAnchor="middle"
                      className="fill-foreground text-[11px] font-medium"
                    >
                      {run.shortLabel}
                    </text>
                    <text
                      x={cx}
                      y={plotBottom + 34}
                      textAnchor="middle"
                      className="fill-muted-foreground text-[10px] tnum"
                    >
                      {run.structure_failures} struct fail
                    </text>
                    <text
                      x={cx}
                      y={plotBottom + 49}
                      textAnchor="middle"
                      className="fill-muted-foreground text-[10px] tnum"
                    >
                      {run.paired === "—" ? "baseline" : run.paired}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        ) : (
          <div className="mt-5 overflow-x-auto">
            <table className="w-full min-w-[42rem] text-sm tnum">
              <caption className="sr-only">
                Gemma 4 validation ablations across 91 unseen sections
              </caption>
              <thead>
                <tr className="border-b border-border text-left text-muted-foreground">
                  <th scope="col" className="py-2 pr-3 font-medium">
                    Run
                  </th>
                  <th scope="col" className="py-2 pr-3 font-medium text-right">
                    Full fixes
                  </th>
                  <th scope="col" className="py-2 pr-3 font-medium text-right">
                    Struct breaks
                  </th>
                  <th scope="col" className="py-2 pr-3 font-medium text-right">
                    vs Base
                  </th>
                  <th scope="col" className="py-2 pr-3 font-medium text-right">
                    p
                  </th>
                  <th scope="col" className="py-2 font-medium">
                    Finding
                  </th>
                </tr>
              </thead>
              <tbody>
                {ablations.map((run) => (
                  <tr key={run.id} className="border-b border-border/60 last:border-0">
                    <th scope="row" className="py-2 pr-3 text-left font-medium">
                      {run.label}
                    </th>
                    <td className="py-2 pr-3 text-right">
                      {run.full_fixes}/91 ({((run.full_fixes / run.rows) * 100).toFixed(1)}%)
                    </td>
                    <td className="py-2 pr-3 text-right">{run.structure_failures}</td>
                    <td className="py-2 pr-3 text-right">{run.paired}</td>
                    <td className="py-2 pr-3 text-right">{run.p}</td>
                    <td className="py-2 text-xs text-muted-foreground">{run.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="card mt-6 p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-semibold text-foreground">
              Gemma 4 chat-template parity fix
            </h3>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Stock Gemma 4 dropped <code>&lt;|channel&gt;thought&lt;channel|&gt;</code> during
              training and spiked gradients. Aligning the template stabilized RL and restored stock{" "}
              <code>chat_template.jinja</code> on merge with {tp.testLeaks} leaks.
            </p>
          </div>
          <Badge tone="pass">390x lower grad_norm</Badge>
        </div>

        <svg
          viewBox="0 0 680 78"
          className="mt-4 w-full"
          role="img"
          aria-label="Comparison bar chart: Stock template peaked at grad norm 50.82 with KL 0.6757. Aligned template stayed at grad norm 0.13 with KL 0.0167."
        >
          <text x="0" y="16" className="fill-foreground text-[11px] font-medium">
            Stock template mismatch
          </text>
          <text
            x="680"
            y="16"
            textAnchor="end"
            className="fill-fail text-[11px] font-semibold tnum"
          >
            grad_norm {tp.stockGradPeak} · pos/kl {tp.stockKlMean}
          </text>
          <rect x="0" y="22" width="680" height="10" rx="5" fill="var(--muted)" />
          <rect x="0" y="22" width="680" height="10" rx="5" fill="var(--fail)" />

          <text x="0" y="54" className="fill-foreground text-[11px] font-medium">
            Aligned training template (gemma4_offline_nothink.jinja)
          </text>
          <text
            x="680"
            y="54"
            textAnchor="end"
            className="fill-pass text-[11px] font-semibold tnum"
          >
            grad_norm {tp.alignedGradMin} to {tp.alignedGradMax} · pos/kl {tp.alignedKlMean}
          </text>
          <rect x="0" y="60" width="680" height="10" rx="5" fill="var(--muted)" />
          <rect x="0" y="60" width="8" height="10" rx="4" fill="var(--pass)" />
        </svg>
      </div>
    </section>
  );
}
