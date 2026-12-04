import { ArrowDown, ExternalLink } from "lucide-react";
import { headline as h, meta, isPlaceholder } from "@/data/results";
import { Badge } from "./ui";

function Kpi({ label, from, to, delta, sub, good = true }: { label: string; from: string; to: string; delta: string; sub: string; good?: boolean }) {
  return (
    <div className="card p-5">
      <h3 className="text-sm font-medium text-muted-foreground">{label}</h3>
      <p className="mt-3 flex flex-wrap items-baseline gap-x-2 tnum">
        <span className="text-base text-muted-foreground line-through decoration-1">{from}</span>
        <span aria-hidden="true" className="text-muted-foreground">→</span>
        <span className="sr-only">to</span>
        <span className="text-3xl font-semibold text-grpo">{to}</span>
      </p>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <Badge tone={good ? "pass" : "neutral"}>{delta}</Badge>
        <span className="text-xs text-muted-foreground tnum">{sub}</span>
      </div>
    </div>
  );
}

export function Hero() {
  const links = [
    { href: meta.links.model, label: "Hugging Face Model" },
    { href: meta.links.dataset, label: "Hugging Face Dataset" },
    { href: meta.links.github, label: "GitHub Repo" },
  ];
  return (
    <section aria-labelledby="title" className="pb-16">
      <ul className="flex flex-wrap gap-2" aria-label="Submission metadata">
        {["White Circle Halo Competition", "Track: ft-hf", "Team lead: @rhedwan"].map((t) => (
          <li key={t} className="rounded-full border border-border bg-card px-3 py-1 text-xs font-medium text-muted-foreground">{t}</li>
        ))}
      </ul>
      <h1 id="title" className="mt-6 max-w-[22ch] text-4xl leading-[1.1] sm:text-5xl lg:text-6xl text-foreground">
        Offline GRPO with browser axe-core verification for HTML accessibility repair
      </h1>
      <div className="prose-w mt-6 text-muted-foreground">
        <p>
          Training <code className="text-sm text-foreground">{meta.base}</code> directly with offline GRPO, rewarded by an offline Chromium{" "}
          <code className="text-sm text-foreground">axe-core 4.14.1</code> run plus a strict HTML structure check, repairs real-world WCAG
          violations without rewriting the page. Synthetic SFT taught the model to copy its input; verified RL from the base checkpoint taught it to fix only what is broken.
        </p>
      </div>
      <nav aria-label="Project links" className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm font-medium">
        {links.map((l) => (
          <a key={l.href} href={l.href} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-primary underline underline-offset-4 hover:text-foreground">
            {l.label} <ExternalLink className="size-3.5" aria-hidden="true" /><span className="sr-only">(opens in new tab)</span>
          </a>
        ))}
        <a href="#explorer" className="inline-flex items-center gap-1 text-foreground underline underline-offset-4">
          Explore Before/After Diffs <ArrowDown className="size-3.5" aria-hidden="true" />
        </a>
      </nav>
      {isPlaceholder && (
        <p role="note" className="mt-6 rounded-md border border-sft/40 bg-sft-tint px-3 py-2 text-sm text-sft">
          Placeholder data: per-rule, per-domain and example figures are illustrative until <code>results.json</code> is loaded.
        </p>
      )}
      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Kpi label="Held-out full repairs" from={`${(h.heldOut.base * 100).toFixed(1)}%`} to={`${(h.heldOut.grpo * 100).toFixed(1)}%`} delta={`+${h.heldOut.net} net`} sub={`p = ${h.heldOut.p}`} />
        <Kpi label="Mean M1 grade" from={h.m1.base.toFixed(4)} to={h.m1.grpo.toFixed(4)} delta={`+${h.m1.delta.toFixed(4)}`} sub={`95% CI [${h.m1.ci[0].toFixed(4)}, ${h.m1.ci[1].toFixed(4)}]`} />
        <Kpi label="Structure failures" from={String(h.structure.base)} to={String(h.structure.grpo)} delta={`${(h.structure.change * 100).toFixed(1)}%`} sub={`of ${h.heldOut.n} sections`} />
        <div className="card p-5">
          <h3 className="text-sm font-medium text-muted-foreground">General capability</h3>
          <dl className="mt-3 space-y-1 tnum">
            <div className="flex justify-between gap-2"><dt className="font-mono text-sm">GSM8K</dt><dd className="text-xl font-semibold">{h.general.gsm8k.deltaPp.toFixed(2)} pp</dd></div>
            <div className="flex justify-between gap-2"><dt className="font-mono text-sm">MMLU</dt><dd className="text-xl font-semibold">{h.general.mmlu.deltaPp.toFixed(2)} pp</dd></div>
          </dl>
          <div className="mt-3"><Badge tone="neutral">n.s. (McNemar)</Badge></div>
        </div>
      </div>
    </section>
  );
}
