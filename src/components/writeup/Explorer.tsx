import { useState } from "react";
import { AlertTriangle, Check, X } from "lucide-react";
import { examples, ruleIds, type Example, type Output, type RuleId } from "@/data/results";
import { cn } from "@/lib/utils";
import { Badge, FilterPill, Segmented, SectionHeading } from "./ui";

type Filter = "all" | "failures" | RuleId;
type View = "diff" | "full";

function Code({ html, compareTo, view }: { html: string; compareTo?: string; view: View }) {
  const ref = new Set((compareTo ?? "").split("\n").map((l) => l.trim()));
  const lines = html.split("\n");
  const removed = compareTo && view === "diff"
    ? compareTo.split("\n").filter((l) => !new Set(lines.map((x) => x.trim())).has(l.trim()))
    : [];
  return (
    <pre className="overflow-x-auto rounded-md border border-border bg-muted/50 p-3 text-[0.78rem] leading-relaxed"><code>
      {lines.map((l, i) => {
        const added = compareTo !== undefined && view === "diff" && !ref.has(l.trim());
        return (
          <span key={i} className={cn("block whitespace-pre", added && "bg-pass-tint text-pass")}>
            {view === "diff" && compareTo !== undefined && <span aria-hidden="true" className="select-none pr-2 text-muted-foreground">{added ? "+" : " "}</span>}
            {added && <span className="sr-only">added: </span>}{l}
          </span>
        );
      })}
      {removed.map((l, i) => (
        <span key={`r${i}`} className="block whitespace-pre bg-fail-tint text-fail line-through decoration-1">
          <span aria-hidden="true" className="select-none pr-2">−</span><span className="sr-only">removed: </span>{l}
        </span>
      ))}
    </code></pre>
  );
}

function GradeBar({ o }: { o: Output }) {
  const parts = [
    { k: "a11y", v: o.grade.a11y, label: "axe-core" },
    { k: "structure", v: o.grade.structure, label: "Structure" },
  ];
  return (
    <div className="mt-3">
      <div className="flex items-center justify-between text-xs text-muted-foreground tnum">
        <span>M1 grade</span><span className="font-semibold text-foreground">{o.grade.total.toFixed(2)}</span>
      </div>
      <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-muted" aria-hidden="true">
        <div className={cn("h-full", o.grade.total === 1 ? "bg-pass" : o.grade.total > 0 ? "bg-sft" : "bg-fail")} style={{ width: `${o.grade.total * 100}%` }} />
      </div>
      <ul className="mt-2 flex flex-wrap gap-2">
        {parts.map((p) => (
          <li key={p.k}><Badge tone={p.v === 1 ? "pass" : "fail"}>{p.v === 1 ? <Check className="size-3" aria-hidden="true" /> : <X className="size-3" aria-hidden="true" />}{p.label} {p.v.toFixed(1)}</Badge></li>
        ))}
      </ul>
    </div>
  );
}

function Panel({ title, tone, o, original, view }: { title: string; tone: "baseline" | "grpo"; o: Output; original: string; view: View }) {
  return (
    <div className={cn("card min-w-0 p-4 border-t-4", tone === "grpo" ? "border-t-grpo" : "border-t-baseline")}>
      <h4 className="font-semibold">{title}</h4>
      <div className="mt-2 flex flex-wrap gap-2">
        {o.violations.length === 0 ? <Badge tone="pass"><Check className="size-3" aria-hidden="true" />0 violations</Badge>
          : o.violations.map((v) => <Badge key={v} tone="fail"><X className="size-3" aria-hidden="true" />{v}</Badge>)}
        <Badge tone={o.structureOk ? "pass" : "fail"}>{o.structureOk ? <Check className="size-3" aria-hidden="true" /> : <X className="size-3" aria-hidden="true" />}{o.structureOk ? "structure preserved" : "structure broken"}</Badge>
      </div>
      <div className="mt-3"><Code html={o.html} compareTo={original} view={view} /></div>
      <p className="mt-2 text-sm text-muted-foreground">{o.note}</p>
      <GradeBar o={o} />
    </div>
  );
}

export function Explorer() {
  const [filter, setFilter] = useState<Filter>("all");
  const [view, setView] = useState<View>("diff");
  const list = examples.filter((e) => filter === "all" || (filter === "failures" ? e.outcome === "failure" : e.rule === filter));
  const [selId, setSelId] = useState(examples[0]?.id ?? "");
  const sel: Example | undefined = list.find((e) => e.id === selId) ?? list[0];
  const failures = examples.filter((e) => e.outcome === "failure").length;

  return (
    <section aria-labelledby="explorer" className="py-16 border-t border-border">
      <SectionHeading id="explorer" eyebrow="§4 · Explorer" title="Before / after repair explorer">
        <p>Wins and remaining failures, side by side. Added lines are marked <span className="font-mono text-pass">+</span>, removed lines <span className="font-mono text-fail">−</span>.</p>
      </SectionHeading>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter examples">
        <FilterPill active={filter === "all"} onClick={() => setFilter("all")}>All ({examples.length})</FilterPill>
        {ruleIds.filter((r) => examples.some((e) => e.rule === r)).map((r) => (
          <FilterPill key={r} active={filter === r} onClick={() => setFilter(r)}><span className="font-mono text-xs">{r}</span></FilterPill>
        ))}
        <FilterPill active={filter === "failures"} onClick={() => setFilter("failures")}>
          <span className="inline-flex items-center gap-1"><AlertTriangle className="size-3.5" aria-hidden="true" />Honest Failures ({failures})</span>
        </FilterPill>
      </div>

      <ul className="mt-5 grid gap-2 sm:grid-cols-2 lg:grid-cols-3" aria-label="Examples">
        {list.map((e) => (
          <li key={e.id}>
            <button type="button" aria-pressed={sel?.id === e.id} onClick={() => setSelId(e.id)}
              className={cn("w-full rounded-md border p-3 text-left transition-colors", sel?.id === e.id ? "border-primary bg-accent" : "border-border bg-card hover:border-foreground/30")}>
              <span className="block truncate font-mono text-sm">{e.domain}</span>
              <span className="mt-1 flex flex-wrap items-center gap-2">
                <span className="font-mono text-xs text-muted-foreground">{e.rule}</span>
                {e.outcome === "win" ? <Badge tone="pass"><Check className="size-3" aria-hidden="true" />Repaired</Badge> : <Badge tone="fail"><AlertTriangle className="size-3" aria-hidden="true" />Failure</Badge>}
              </span>
            </button>
          </li>
        ))}
      </ul>

      {sel && (
        <div className="mt-6" aria-live="polite">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-lg font-semibold"><span className="font-mono text-base">{sel.domain}</span> · <span className="font-mono text-base text-muted-foreground">{sel.rule}</span></h3>
            <Segmented label="Code view" size="sm" value={view} onChange={setView} options={[{ value: "diff", label: "Diff view" }, { value: "full", label: "Full HTML" }]} />
          </div>
          <div className="grid gap-4 lg:grid-cols-3">
            <div className="card min-w-0 p-4 border-t-4 border-t-fail">
              <h4 className="font-semibold">Original broken HTML</h4>
              <div className="mt-2 flex flex-wrap gap-2">
                {sel.original.violations.map((v) => <Badge key={v} tone="fail"><X className="size-3" aria-hidden="true" />{v}</Badge>)}
              </div>
              <div className="mt-3"><Code html={sel.original.html} view={view} /></div>
            </div>
            <Panel title="Base Qwen3-4B output" tone="baseline" o={sel.base} original={sel.original.html} view={view} />
            <Panel title="GRPO R1 output" tone="grpo" o={sel.grpo} original={sel.original.html} view={view} />
          </div>
        </div>
      )}
    </section>
  );
}
