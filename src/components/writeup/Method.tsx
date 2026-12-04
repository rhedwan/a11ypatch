import { headline as h } from "@/data/results";
import { SectionHeading } from "./ui";

const steps = [
  { n: "01", title: "Real web corpus", body: <>Firecrawl Local 0.1.1 across <b className="tnum">813</b> pages, <b className="tnum">183</b> domains, <b className="tnum">68</b> countries → <b className="tnum">3,878</b> verified broken HTML sections.</>, foot: "3,111 train · 91 val · 676 held-out test · zero domain overlap" },
  { n: "02", title: "Deterministic M1 verifier", body: <>Offline Chromium + <code>axe-core 4.14.1</code> + strict structure check: visible text, links, images and form controls must survive intact.</>, foot: "M4 alt-text policy kept off after calibration" },
  { n: "03", title: "Halo offline GRPO", body: <>Trained directly from base Qwen3-4B. LoRA <code>r=16</code>, <code>kl_beta=0.04</code>, 270 steps on Modal H100.</>, foot: "No SFT warm start" },
];

export function Method() {
  return (
    <section aria-labelledby="method" className="py-16 border-t border-border">
      <SectionHeading id="method" eyebrow="§2 · Method" title="Method & pipeline">
        <p>Every reward comes from a real browser run. No learned judge, no synthetic targets.</p>
      </SectionHeading>
      <ol className="grid gap-4 lg:grid-cols-[1fr_auto_1fr_auto_1fr] lg:items-stretch">
        {steps.map((s, i) => (
          <li key={s.n} className="contents">
            <div className="card flex flex-col p-5">
              <span className="font-mono text-xs text-primary">{s.n}</span>
              <h3 className="mt-1 text-lg font-semibold">{s.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground [&_b]:text-foreground [&_code]:text-foreground [&_code]:text-[0.8rem]">{s.body}</p>
              <p className="mt-auto pt-4 font-mono text-xs text-muted-foreground tnum">{s.foot}</p>
            </div>
            {i < steps.length - 1 && (
              <div aria-hidden="true" className="flex items-center justify-center text-muted-foreground">
                <span className="lg:hidden">↓</span><span className="hidden lg:inline">→</span>
              </div>
            )}
          </li>
        ))}
      </ol>
      <aside aria-labelledby="sft-why" className="mt-10 rounded-lg border border-sft/40 bg-sft-tint p-5 sm:p-6">
        <h3 id="sft-why" className="text-lg font-semibold text-foreground">Why synthetic SFT failed</h3>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="rounded-md border border-border bg-card p-4">
            <p className="text-sm text-muted-foreground">Synthetic SFT · held-out full repairs</p>
            <p className="mt-1 text-3xl font-semibold text-sft tnum">{(h.sft.fullRepair * 100).toFixed(1)}%</p>
            <p className="mt-1 text-sm text-muted-foreground tnum">{(h.sft.unchanged * 100).toFixed(1)}% of outputs were unchanged copies of the input</p>
          </div>
          <div className="rounded-md border border-border bg-card p-4">
            <p className="text-sm text-muted-foreground">Base Qwen3-4B · held-out full repairs</p>
            <p className="mt-1 text-3xl font-semibold text-baseline tnum">{(h.heldOut.base * 100).toFixed(1)}%</p>
            <p className="mt-1 text-sm text-muted-foreground">SFT made the model worse than doing nothing.</p>
          </div>
        </div>
        <p className="prose-w mt-4 text-sm text-foreground">
          Diagnosis: the synthetic icon-link templates carried a marker copy bias, so the model learned that echoing the input was usually rewarded. We dropped SFT and ran GRPO directly from the base checkpoint.
        </p>
      </aside>
    </section>
  );
}
