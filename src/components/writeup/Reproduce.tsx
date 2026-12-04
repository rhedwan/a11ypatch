import { useState } from "react";
import { Copy, Check } from "lucide-react";
import { meta } from "@/data/results";
import { Segmented, SectionHeading } from "./ui";

const cmds = {
  eval: `git clone ${meta.links.github}.git && cd a11y-repair-grpo
uv sync
modal run eval/run_heldout.py \\
  --model ${meta.model} \\
  --split test --decoding greedy,sampled4 \\
  --axe-version 4.14.1 --out results.json`,
  train: `modal run train/halo_grpo.py \\
  --base ${meta.base} \\
  --lora-r 16 --kl-beta 0.04 --steps 270 \\
  --reward m1 --m4-policy off \\
  --gpu H100`,
};

const platforms = [
  { name: "Modal", body: "H100 GRPO training, rollouts and evaluation; offline CPU Chromium workers for axe-core grading." },
  { name: "Firecrawl", body: "Firecrawl Local 0.1.1, self-hosted: 813 pages crawled, 0 cloud credits used." },
  { name: "Lovable", body: "This interactive writeup and before/after explorer." },
  { name: "Hugging Face", body: "Public model weights and the section dataset." },
  { name: "White Circle", body: "M4 alt-text policy evaluated during calibration; kept off during training because it did not improve the verifier." },
];

const materials = [
  ["Qwen/Qwen3-4B-Instruct-2507", meta.baseSha.slice(0, 12), "Base model"],
  ["axe-core", "4.14.1", "Accessibility rule engine"],
  ["Halo", "—", "Offline GRPO trainer"],
  ["Firecrawl Local", "0.1.1", "Web corpus crawl"],
  ["GSM8K", "test, n=1,319", "General-capability check"],
  ["MMLU", "subset, n=570", "General-capability check"],
];

export function Reproduce() {
  const [tab, setTab] = useState<"eval" | "train">("eval");
  const [copied, setCopied] = useState("");
  const copy = async () => {
    try { await navigator.clipboard.writeText(cmds[tab]); setCopied("Command copied to clipboard."); }
    catch { setCopied("Copy failed. Select the text manually."); }
    window.setTimeout(() => setCopied(""), 2500);
  };
  return (
    <section aria-labelledby="reproduce" className="py-16 border-t border-border">
      <SectionHeading id="reproduce" eyebrow="§5 · Reproduce" title="Reproduce, platforms & limits" />
      <h3 className="text-lg font-semibold">How to reproduce</h3>
      <div className="card mt-3 overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border p-2">
          <Segmented label="Command" size="sm" value={tab} onChange={setTab} options={[{ value: "eval", label: "Single-Command Eval" }, { value: "train", label: "Halo Offline GRPO Training" }]} />
          <button type="button" onClick={copy} className="inline-flex items-center gap-1.5 rounded-md border border-border px-2.5 py-1 text-xs font-medium hover:bg-muted">
            {copied.startsWith("Command") ? <Check className="size-3.5" aria-hidden="true" /> : <Copy className="size-3.5" aria-hidden="true" />} Copy
          </button>
        </div>
        <pre className="overflow-x-auto p-4 text-[0.8rem] leading-relaxed"><code>{cmds[tab]}</code></pre>
        <p aria-live="polite" className="sr-only">{copied}</p>
      </div>

      <h3 id="platforms" className="mt-12 text-lg font-semibold scroll-mt-24">Platforms used</h3>
      <ul className="mt-3 grid gap-4 sm:grid-cols-2">
        {platforms.map((p) => (
          <li key={p.name} className="card p-4"><p className="font-semibold">{p.name}</p><p className="mt-1 text-sm text-muted-foreground">{p.body}</p></li>
        ))}
      </ul>

      <h3 className="mt-12 text-lg font-semibold">Third-party materials & versions</h3>
      <div className="card mt-3 overflow-x-auto">
        <table className="w-full min-w-[30rem] text-sm tnum">
          <caption className="sr-only">Third-party materials and pinned versions</caption>
          <thead><tr className="border-b border-border text-left text-muted-foreground">
            <th scope="col" className="p-3 font-medium">Material</th><th scope="col" className="p-3 font-medium">Version</th><th scope="col" className="p-3 font-medium">Role</th>
          </tr></thead>
          <tbody>{materials.map(([a, b, c]) => (
            <tr key={a} className="border-b border-border/60 last:border-0">
              <th scope="row" className="p-3 text-left font-normal"><code>{a}</code></th><td className="p-3"><code>{b}</code></td><td className="p-3 text-muted-foreground">{c}</td>
            </tr>))}
          </tbody>
        </table>
      </div>

      <aside aria-labelledby="limits" className="mt-12 rounded-lg border-2 border-foreground/80 bg-card p-5 sm:p-6">
        <h3 id="limits" className="text-lg font-semibold">Honest limitations</h3>
        <ul className="prose-w mt-3 list-disc space-y-2 pl-5 text-[0.95rem] text-foreground">
          <li>Automated checks find only part of real accessibility issues (Deque's study: roughly 57% of issues by volume). A pass here is not WCAG conformance.</li>
          <li>Out of scope: color contrast, external CSS/JS behaviour, and testing with real screen-reader users.</li>
          <li>The White Circle M4 alt-text policy was calibrated and then kept off; alt-text quality is not rewarded beyond axe-core presence rules.</li>
          <li>Structure checks use a raw <code>html5lib</code> parse; malformed fragments can hit parser edge cases that over- or under-count changes.</li>
        </ul>
      </aside>
    </section>
  );
}
