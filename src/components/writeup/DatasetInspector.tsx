import { useMemo, useState } from "react";
import { Check, Search, X } from "lucide-react";
import { trainingSamples, type TrainingSample } from "@/data/results";
import { cn } from "@/lib/utils";
import { Badge, FilterPill, SectionHeading } from "./ui";

type StageFilter = "all" | "stage1_rsft" | "stage2_grpo";

export function DatasetInspector() {
  const [stage, setStage] = useState<StageFilter>("all");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<TrainingSample | undefined>(trainingSamples[0]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return trainingSamples.filter((row) => {
      if (stage !== "all" && row.stage !== stage) return false;
      if (!q) return true;
      return (
        row.domain.toLowerCase().includes(q) ||
        row.rules.some((r) => r.toLowerCase().includes(q)) ||
        row.id.toLowerCase().includes(q)
      );
    });
  }, [stage, query]);

  const active = filtered.find((r) => r.sample_index === selected?.sample_index) ?? filtered[0];

  return (
    <section aria-labelledby="dataset-inspector" className="py-16 border-t border-border">
      <SectionHeading
        id="dataset-inspector"
        eyebrow="§5 · Data Quality Audit"
        title="100-row random training sample inspector (seed 42)"
      >
        <p>
          Directly sampled without curation from our public Hugging Face training splits:{" "}
          <strong className="font-medium text-foreground tnum">75</strong> rows from{" "}
          <code>gemma4_rsft_r1</code> (<span className="tnum">2,775</span> M1-verified{" "}
          <code>grade=1.0</code> Stage-1 repairs) and{" "}
          <strong className="font-medium text-foreground tnum">25</strong> contrast groups from{" "}
          <code>gemma4_offline_grpo_s2</code> (<span className="tnum">657</span> Stage-2 on-policy
          groups). Zero domains overlap the 91-row validation or 676-row test splits.
        </p>
      </SectionHeading>

      <div className="card p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter training stage">
            <FilterPill active={stage === "all"} onClick={() => setStage("all")}>
              All 100 rows
            </FilterPill>
            <FilterPill active={stage === "stage1_rsft"} onClick={() => setStage("stage1_rsft")}>
              Stage-1 ReST-SFT (75)
            </FilterPill>
            <FilterPill active={stage === "stage2_grpo"} onClick={() => setStage("stage2_grpo")}>
              Stage-2 GRPO Groups (25)
            </FilterPill>
          </div>
          <div className="relative w-full sm:w-64">
            <label htmlFor="dataset-search" className="sr-only">
              Filter training rows by domain or WCAG rule
            </label>
            <Search
              className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <input
              id="dataset-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search domain or rule…"
              className="w-full rounded-md border border-input bg-card py-1.5 pl-8 pr-3 text-sm placeholder:text-muted-foreground"
            />
          </div>
        </div>

        <div className="mt-5 grid gap-5 lg:grid-cols-[20rem_minmax(0,1fr)]">
          <div className="max-h-[28rem] overflow-y-auto rounded-md border border-border">
            <ul aria-label="Sampled training rows" className="divide-y divide-border/60">
              {filtered.map((row) => (
                <li key={row.sample_index}>
                  <button
                    type="button"
                    aria-pressed={active?.sample_index === row.sample_index}
                    onClick={() => setSelected(row)}
                    className={cn(
                      "w-full px-3 py-2.5 text-left text-xs transition-colors",
                      active?.sample_index === row.sample_index
                        ? "bg-muted text-foreground"
                        : "bg-card hover:bg-muted/50",
                    )}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate font-mono font-medium">
                        #{row.sample_index} · {row.domain}
                      </span>
                      <Badge tone={row.stage === "stage2_grpo" ? "grpo" : "neutral"}>
                        {row.stage === "stage2_grpo" ? "S2 GRPO" : "S1 ReST"}
                      </Badge>
                    </div>
                    <p className="mt-1 truncate font-mono text-[0.7rem] text-muted-foreground">
                      {row.rules.join(", ")}
                    </p>
                  </button>
                </li>
              ))}
              {filtered.length === 0 && (
                <li className="p-6 text-center text-sm text-muted-foreground">
                  No sampled rows match.
                </li>
              )}
            </ul>
          </div>

          {active && (
            <div className="min-w-0 space-y-4" aria-live="polite">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
                <div>
                  <h3 className="font-mono text-sm font-semibold">
                    Row #{active.sample_index} · {active.domain} ({active.id})
                  </h3>
                  <p className="mt-0.5 text-xs text-muted-foreground">{active.source}</p>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {active.rules.map((r) => (
                    <Badge key={r} tone="neutral">
                      {r}
                    </Badge>
                  ))}
                  <Badge tone="pass">
                    <Check className="size-3" aria-hidden="true" /> verified grade{" "}
                    {active.grade.toFixed(2)}
                  </Badge>
                </div>
              </div>

              <div className="grid gap-3">
                <div>
                  <h4 className="text-xs font-medium text-muted-foreground">
                    Input broken HTML section
                  </h4>
                  <pre className="mt-1 max-h-44 overflow-auto rounded-md border border-border bg-muted/50 p-3 text-[0.75rem] leading-relaxed">
                    <code>{active.before_html}</code>
                  </pre>
                </div>

                <div>
                  <h4 className="text-xs font-medium text-pass">
                    {active.stage === "stage2_grpo"
                      ? `Winning on-policy rollout (grade ${active.grade.toFixed(2)})`
                      : `Verified Stage-1 target repair (grade ${active.grade.toFixed(2)})`}
                  </h4>
                  <pre className="mt-1 max-h-44 overflow-auto rounded-md border border-pass/30 bg-pass-tint/40 p-3 text-[0.75rem] leading-relaxed">
                    <code>{active.repaired_html}</code>
                  </pre>
                </div>

                {active.stage === "stage2_grpo" && active.rejected_html && (
                  <div>
                    <h4 className="flex items-center gap-1 text-xs font-medium text-fail">
                      <X className="size-3" aria-hidden="true" /> Contrast negative rollout from
                      same group (grade {(active.rejected_grade ?? 0).toFixed(2)})
                    </h4>
                    <pre className="mt-1 max-h-36 overflow-auto rounded-md border border-fail/30 bg-fail-tint/40 p-3 text-[0.75rem] leading-relaxed">
                      <code>{active.rejected_html}</code>
                    </pre>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
