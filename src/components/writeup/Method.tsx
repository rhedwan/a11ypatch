import { useState } from "react";
import { ablations } from "@/data/results";
import { Badge, Segmented, SectionHeading } from "./ui";

const steps = [
  {
    n: "01",
    title: "Real multilingual web corpus",
    body: (
      <>
        Firecrawl Local 0.1.1 scraped <b className="tnum">813</b> public pages across{" "}
        <b className="tnum">183</b> domains in <b className="tnum">68</b> countries →{" "}
        <b className="tnum">3,878</b> browser-verified broken sections.
      </>
    ),
    foot: "3,111 train · 91 val · 676 held-out test · zero domain overlap",
  },
  {
    n: "02",
    title: "Deterministic M1 verifier",
    body: (
      <>
        Offline Chromium + <code>axe-core 4.14.1</code> + strict <code>html5lib</code> structure
        check: visible text, links, images, and form controls must stay intact.
      </>
    ),
    foot: "M4 White Circle alt-text reward kept off after blind calibration",
  },
  {
    n: "03",
    title: "Stage-1 verified ReST-SFT",
    body: (
      <>
        Halo SFT on <b className="tnum">2,775</b> M1-verified <code>grade = 1.0</code> repairs
        covering all 13 WCAG rules (184 packed steps, <b className="tnum">635 s</b> on 1× H200).
      </>
    ),
    foot: "Lifted train pass@8 from 70.4% to 94.3% · val 67 → 81/91",
  },
  {
    n: "04",
    title: "Stage-2 on-policy offline GRPO",
    body: (
      <>
        Halo offline GRPO on <b className="tnum">657</b> fresh on-policy contrast groups (329 steps,
        LoRA <code>r=64</code>, <code>kl_beta=0.04</code>, 1× H200).
      </>
    ),
    foot: "pos/kl = 0.0024 vs neg/kl = 0.0422 · val 84/91 (+17/-0)",
  },
];

export function Method() {
  const [abView, setAbView] = useState<"chart" | "table">("chart");

  return (
    <section aria-labelledby="method" className="py-16 border-t border-border">
      <SectionHeading
        id="method"
        eyebrow="§2 · Method & Ablations"
        title="Why Gemma 4 needed two-stage post-training"
      >
        <p>
          Every reward comes from a deterministic offline Chromium run. Base Gemma 4 already knew
          how to fix accessibility attributes, yet broke DOM structure on 57.8% of held-out sections
          by adding unrequested <code className="text-sm text-foreground">&lt;label&gt;</code>{" "}
          wrappers, <code className="text-sm text-foreground">&lt;time&gt;</code> tags, or{" "}
          <code className="text-sm text-foreground">role="search"</code> attributes.
        </p>
      </SectionHeading>

      <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {steps.map((s) => (
          <li key={s.n} className="card flex flex-col p-5">
            <span className="font-mono text-xs text-muted-foreground">{s.n}</span>
            <h3 className="mt-1 text-base font-semibold">{s.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground [&_b]:text-foreground [&_code]:text-foreground [&_code]:text-[0.8rem]">
              {s.body}
            </p>
            <p className="mt-auto pt-4 font-mono text-xs text-muted-foreground tnum">{s.foot}</p>
          </li>
        ))}
      </ol>

      <div className="card mt-8 p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-semibold">
              Validation ablation progression (91 unseen sections, 9 domains)
            </h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Four scraped <code className="text-xs">observador.pt</code> inputs fail raw{" "}
              <code>html5lib</code> parsing, setting the parseable ceiling at 87/91 (95.6%). Locked
              Stage-2 repaired 84/87 (96.6%).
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
          <div
            className="mt-6 space-y-4"
            role="img"
            aria-label="Bar chart of six Gemma 4 validation runs from 73.6% to 92.3%. Switch to Table for exact figures."
          >
            {ablations.map((run) => {
              const rate = (run.full_fixes / run.rows) * 100;
              const isLocked = run.id === "rsft_grpo_r1";
              const isStage1 = run.id === "rsft_r1";
              return (
                <div
                  key={run.id}
                  className="grid grid-cols-1 gap-1.5 sm:grid-cols-[17rem_minmax(0,1fr)_8.5rem] sm:items-center sm:gap-4"
                >
                  <div className="min-w-0">
                    <span className="text-sm font-medium text-foreground">{run.label}</span>
                  </div>
                  <div className="relative h-6 rounded bg-muted">
                    <div
                      className={
                        isLocked
                          ? "h-full rounded bg-grpo"
                          : isStage1
                            ? "h-full rounded bg-grpo/60"
                            : "h-full rounded bg-baseline/70"
                      }
                      style={{ width: `${rate}%` }}
                    />
                    <div
                      className="absolute inset-y-0 border-r-2 border-dashed border-foreground/40"
                      style={{ left: `${(87 / 91) * 100}%` }}
                      title="Parseable ceiling: 87/91 (95.6%)"
                    />
                  </div>
                  <div className="flex items-center justify-between gap-2 text-xs tnum sm:justify-end">
                    <span className={isLocked ? "font-semibold text-grpo" : "text-foreground"}>
                      {run.full_fixes}/91 ({rate.toFixed(1)}%)
                    </span>
                    <Badge tone={isLocked ? "pass" : "neutral"}>
                      {run.structure_failures} struct
                    </Badge>
                  </div>
                </div>
              );
            })}
            <p className="text-xs text-muted-foreground">
              Dashed line marks the 87/91 (95.6%) parseable HTML ceiling. Three single-stage GRPO
              variants plateaued at 70–73/91 because 916 of 3,111 training prompts had 0/8 passing
              base rollouts, and Halo's <code>prob_weighted</code> objective scales off-policy
              gradients by base policy probability π.
            </p>
          </div>
        ) : (
          <div className="mt-6 overflow-x-auto">
            <table className="w-full min-w-[44rem] text-sm tnum">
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
                    Struct failures
                  </th>
                  <th scope="col" className="py-2 pr-3 font-medium text-right">
                    Paired vs base
                  </th>
                  <th scope="col" className="py-2 pr-3 font-medium text-right">
                    McNemar p
                  </th>
                  <th scope="col" className="py-2 font-medium">
                    Key finding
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

      <aside aria-labelledby="template-fix" className="mt-6 rounded-[10px] bg-muted p-5 sm:p-6">
        <h3 id="template-fix" className="text-base font-semibold text-foreground">
          Gemma 4 engineering catch: train/serve chat-template parity
        </h3>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="rounded-md border border-border bg-card p-4">
            <p className="text-xs text-muted-foreground">Stock template mismatch (2-step smoke)</p>
            <p className="mt-1 text-2xl font-semibold text-fail tnum">grad_norm 0.41 → 50.82</p>
            <p className="mt-1 text-xs text-muted-foreground tnum">
              pos/kl_mean spiked to 0.6757 because <code>add_generation_prompt=False</code> dropped{" "}
              <code>&lt;|channel&gt;thought\n&lt;channel|&gt;</code>
            </p>
          </div>
          <div className="rounded-md border border-border bg-card p-4">
            <p className="text-xs text-muted-foreground">
              Aligned template (gemma4_offline_nothink.jinja)
            </p>
            <p className="mt-1 text-2xl font-semibold text-pass tnum">grad_norm 0.09 – 0.13</p>
            <p className="mt-1 text-xs text-muted-foreground tnum">
              pos/kl_mean stayed 0.0167; stock <code>chat_template.jinja</code> restored on CPU LoRA
              merge → 0 leaks on all 676 test rows
            </p>
          </div>
        </div>
      </aside>
    </section>
  );
}
