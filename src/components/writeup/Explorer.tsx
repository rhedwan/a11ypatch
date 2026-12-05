import { useMemo, useState } from "react";
import { AlertTriangle, Check, Volume2, X } from "lucide-react";
import { examples, ruleIds, type ArmOutput, type Example, type RuleId } from "@/data/results";
import { extractScreenReaderDiff } from "@/lib/screenReader";
import { cn } from "@/lib/utils";
import { Badge, FilterPill, Segmented, SectionHeading } from "./ui";

type Filter = "all" | "failures" | RuleId;
type View = "diff" | "full";
type CompareTarget = "base" | "kimi";

function Code({ html, compareTo, view }: { html: string; compareTo?: string; view: View }) {
  const ref = new Set((compareTo ?? "").split("\n").map((l) => l.trim()));
  const lines = html.split("\n");
  const cur = new Set(lines.map((l) => l.trim()));
  const removed =
    compareTo && view === "diff" ? compareTo.split("\n").filter((l) => !cur.has(l.trim())) : [];

  return (
    <pre className="max-h-72 overflow-auto rounded-md border border-border bg-muted/50 p-3 text-[0.76rem] leading-relaxed">
      <code>
        {lines.map((l, i) => {
          const added = compareTo !== undefined && view === "diff" && !ref.has(l.trim());
          return (
            <span key={i} className={cn("block whitespace-pre", added && "bg-pass-tint text-pass")}>
              {view === "diff" && compareTo !== undefined && (
                <span aria-hidden="true" className="select-none pr-2 text-muted-foreground">
                  {added ? "+" : " "}
                </span>
              )}
              {added && <span className="sr-only">added: </span>}
              {l}
            </span>
          );
        })}
        {removed.map((l, i) => (
          <span
            key={`r${i}`}
            className="block whitespace-pre bg-fail-tint text-fail line-through decoration-1"
          >
            <span aria-hidden="true" className="select-none pr-2">
              −
            </span>
            <span className="sr-only">removed: </span>
            {l}
          </span>
        ))}
      </code>
    </pre>
  );
}

function Panel({
  title,
  tone,
  o,
  original,
  view,
}: {
  title: string;
  tone: "baseline" | "grpo" | "sft";
  o: ArmOutput;
  original: string;
  view: View;
}) {
  return (
    <div
      className={cn(
        "card min-w-0 p-4 border-t-4",
        tone === "grpo" ? "border-t-grpo" : tone === "sft" ? "border-t-sft" : "border-t-baseline",
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h4 className="font-semibold">{title}</h4>
        <span className="font-mono text-xs text-muted-foreground tnum">
          M1 {o.grade.toFixed(2)}
        </span>
      </div>

      <div className="mt-2 flex flex-wrap gap-1.5">
        {o.full_fix ? (
          <Badge tone="pass">
            <Check className="size-3" aria-hidden="true" /> 0 violations
          </Badge>
        ) : (
          <Badge tone="fail">
            <X className="size-3" aria-hidden="true" /> {o.status}
          </Badge>
        )}
        <Badge tone={o.structure_ok ? "pass" : "fail"}>
          {o.structure_ok ? (
            <Check className="size-3" aria-hidden="true" />
          ) : (
            <X className="size-3" aria-hidden="true" />
          )}
          {o.structure_ok ? "structure intact" : "structure broken"}
        </Badge>
      </div>

      <div className="mt-3">
        <Code html={o.html} compareTo={original} view={view} />
      </div>

      <div className="mt-3">
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted" aria-hidden="true">
          <div
            className={cn("h-full", o.grade === 1 ? "bg-pass" : o.grade > 0 ? "bg-sft" : "bg-fail")}
            style={{ width: `${o.grade * 100}%` }}
          />
        </div>
      </div>
    </div>
  );
}

export function Explorer() {
  const [filter, setFilter] = useState<Filter>("all");
  const [view, setView] = useState<View>("diff");
  const [compareWith, setCompareWith] = useState<CompareTarget>("base");
  const list = examples.filter((e) =>
    filter === "all"
      ? true
      : filter === "failures"
        ? e.outcome === "failure"
        : e.rules.includes(filter),
  );
  const [selId, setSelId] = useState(examples[0]?.id ?? "");
  const sel: Example | undefined = list.find((e) => e.id === selId) ?? list[0];
  const failures = examples.filter((e) => e.outcome === "failure").length;

  const srChanges = useMemo(
    () => (sel ? extractScreenReaderDiff(sel.original.html, sel.locked.html) : []),
    [sel],
  );

  return (
    <section aria-labelledby="explorer" className="py-16 border-t border-border">
      <SectionHeading
        id="explorer"
        eyebrow="§4 · Real Held-Out Diffs"
        title="Before / after held-out repair explorer"
      >
        <p>
          Ten real sections taken directly from the 676-row held-out test ledger (8 wins spanning
          every multi-row WCAG rule plus Nigerian <code>ekitistate.gov.ng</code>, and 2 honest
          remaining failures). Compare Locked Gemma 4 against Base Gemma 4 or Frontier Kimi K2.5
          with zero wait.
        </p>
      </SectionHeading>

      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter held-out examples">
        <FilterPill active={filter === "all"} onClick={() => setFilter("all")}>
          All ({examples.length})
        </FilterPill>
        {ruleIds
          .filter((r) => examples.some((e) => e.rules.includes(r)))
          .map((r) => (
            <FilterPill key={r} active={filter === r} onClick={() => setFilter(r)}>
              <span className="font-mono text-xs">{r}</span>
            </FilterPill>
          ))}
        <FilterPill active={filter === "failures"} onClick={() => setFilter("failures")}>
          <span className="inline-flex items-center gap-1">
            <AlertTriangle className="size-3.5" aria-hidden="true" /> Honest Failures ({failures})
          </span>
        </FilterPill>
      </div>

      <ul className="mt-5 grid gap-2 sm:grid-cols-2 lg:grid-cols-5" aria-label="Held-out examples">
        {list.map((e) => (
          <li key={e.id}>
            <button
              type="button"
              aria-pressed={sel?.id === e.id}
              onClick={() => setSelId(e.id)}
              className={cn(
                "w-full rounded-md border p-3 text-left transition-colors",
                sel?.id === e.id
                  ? "border-foreground bg-muted"
                  : "border-border bg-background hover:bg-muted",
              )}
            >
              <span className="block truncate font-mono text-xs text-foreground">
                {e.domain} <span className="text-muted-foreground">{e.country}</span>
              </span>
              <span className="mt-1.5 flex flex-wrap items-center gap-1.5">
                <span className="font-mono text-[0.7rem] text-muted-foreground">{e.rule}</span>
                {e.outcome === "win" ? (
                  <Badge tone="pass">
                    <Check className="size-3" aria-hidden="true" /> 1.00
                  </Badge>
                ) : (
                  <Badge tone="fail">
                    <AlertTriangle className="size-3" aria-hidden="true" /> Fail
                  </Badge>
                )}
              </span>
            </button>
          </li>
        ))}
      </ul>

      {sel && (
        <div className="mt-6 space-y-4" aria-live="polite">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-semibold">
                <span className="font-mono">{sel.domain}</span> ({sel.country}) ·{" "}
                <span className="font-mono text-muted-foreground">{sel.rules.join(", ")}</span> ·{" "}
                <span className="font-mono text-xs text-muted-foreground">{sel.id}</span>
              </h3>
              <p className="mt-1 text-sm text-muted-foreground">{sel.note}</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Segmented
                label="Baseline comparator"
                size="sm"
                value={compareWith}
                onChange={setCompareWith}
                options={[
                  { value: "base", label: `Base G4 (${sel.base.grade.toFixed(2)})` },
                  { value: "kimi", label: `Kimi K2.5 (${sel.kimi.grade.toFixed(2)})` },
                ]}
              />
              <Segmented
                label="Code view"
                size="sm"
                value={view}
                onChange={setView}
                options={[
                  { value: "diff", label: "Diff view" },
                  { value: "full", label: "Full HTML" },
                ]}
              />
            </div>
          </div>

          <div className="grid gap-4 lg:grid-cols-3">
            <div className="card min-w-0 p-4 border-t-4 border-t-fail">
              <div className="flex items-center justify-between gap-2">
                <h4 className="font-semibold">Original broken HTML</h4>
                <span className="font-mono text-xs text-muted-foreground tnum">
                  {sel.original.violation_nodes} node{sel.original.violation_nodes === 1 ? "" : "s"}
                </span>
              </div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {sel.original.violations.map((v) => (
                  <Badge key={v} tone="fail">
                    <X className="size-3" aria-hidden="true" /> {v}
                  </Badge>
                ))}
              </div>
              <div className="mt-3">
                <Code html={sel.original.html} view={view} />
              </div>
            </div>

            {compareWith === "base" ? (
              <Panel
                title="Base Gemma 4 26B-A4B"
                tone="baseline"
                o={sel.base}
                original={sel.original.html}
                view={view}
              />
            ) : (
              <Panel
                title="Frontier Kimi K2.5 (OpenRouter)"
                tone="sft"
                o={sel.kimi}
                original={sel.original.html}
                view={view}
              />
            )}

            <Panel
              title="Locked Gemma 4 (A11yPatch)"
              tone="grpo"
              o={sel.locked}
              original={sel.original.html}
              view={view}
            />
          </div>

          {srChanges.length > 0 && (
            <div className="card p-4">
              <p className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
                <Volume2 className="size-4" aria-hidden="true" /> Screen reader announcement change
                (Original → Locked Gemma 4)
              </p>
              <ul className="mt-2 space-y-1 text-xs">
                {srChanges.map((c, idx) => (
                  <li key={idx} className="font-mono">
                    <span className="text-fail line-through">"{c.before}"</span>{" "}
                    <span aria-hidden="true" className="text-muted-foreground">
                      →
                    </span>{" "}
                    <span className="text-pass">"{c.after}"</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
