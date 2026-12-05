import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { headline as h, meta } from "@/data/results";
import { Segmented, SectionHeading } from "./ui";

const cmds = {
  eval: `# Single-command zero-token evaluation inside halo:hopper-1.3.0 (1x H200)
python a11y-repair-rl/eval/score_model.py \\
  --model ${meta.model} \\
  --dataset ${meta.dataset} \\
  --split test --seed 42 --output-dir /tmp/a11y-eval`,
  train: `# Full two-stage Gemma 4 26B-A4B pipeline on Modal H200
cd a11y-repair-rl
python scripts/modal_gemma4_rollouts.py rollouts --name gemma4-grpo-r1 --mode full --gpu-shards 2 --grade-shards 4
python scripts/modal_gemma4_sft.py all --name gemma4-rsft-r1 --gemma-rollout-run gemma4-grpo-r1 --config configs/sft_rsft_gemma4_26b_a4b.yaml
python scripts/modal_gemma4_rollouts.py rollouts --name gemma4-rsft-grpo-r1 --mode full --model-volume halo-a11y-gemma4-grpo --model-path runs/gemma4-rsft-r1/merged --model-id a11y/gemma4-rsft-grpo-r1 --gpu-shards 2 --grade-shards 4
python scripts/modal_gemma4_train.py all --name gemma4-rsft-grpo-r1 --rollout-run gemma4-rsft-grpo-r1 --config configs/grpo_offline_gemma4_rsft_stage2.yaml --base-volume halo-a11y-gemma4-grpo --base-path runs/gemma4-rsft-r1/merged`,
  openrouter: `# Frontier baseline via OpenRouter + 2-shard offline Modal Chromium M1 grading
cd a11y-repair-rl
python scripts/modal_m7_openrouter.py \\
  --model moonshotai/kimi-k2.5 \\
  --name openrouter-kimi-k2.5-test-01 \\
  --workers 16 --max-tokens 4096 --disable-reasoning`,
};

const platforms = [
  {
    name: "Modal",
    body: "1×–2× H200 sandboxes for all Gemma 4 26B-A4B vLLM rollouts (49,776 completions across Stage 1 and Stage 2), Halo LoRA ReST-SFT (635 s) and offline GRPO training across five ablations, held-out 676-row greedy and 4× temp=1.0 evaluations, GSM8K/MMLU regression checks, offline CPU Chromium axe-core 4.14.1 grading, and this scale-to-zero live FastAPI demo backend.",
  },
  {
    name: "Firecrawl",
    body: "Firecrawl Local 0.1.1 (0 cloud credits) scraped 813 public pages across 183 domains in 68 countries to construct the 3,878 verified real HTML accessibility sections, and backs the live URL audit tab on this demo.",
  },
  {
    name: "OpenRouter",
    body: `Evaluated frontier model moonshotai/kimi-k2.5 across all 676 held-out test sections (${h.cost_per_1k.kimi_prompt_tokens.toLocaleString("en-US")} prompt tokens, ${h.cost_per_1k.kimi_completion_tokens.toLocaleString("en-US")} completion tokens, $${h.cost_per_1k.kimi_total_usd.toFixed(2)} total / $${h.cost_per_1k.kimi_openrouter.toFixed(2)} per 1,000 sections) to benchmark our 4B-active Gemma 4 checkpoint against a frontier coding model.`,
  },
  {
    name: "Lovable",
    body: "Built and hosts this public showcase, live Gemma 4 side-by-side playground, 6-run ablation dashboard, held-out diff explorer, and 100-row dataset inspector (GitHub synced at github.com/rhedwan/a11ypatch).",
  },
  {
    name: "Hugging Face",
    body: "Hosts the public SHA-256-verified merged checkpoint (rhedwan/gemma4-26b-a4b-a11y-repair-grpo, 51.64 GB, stock chat_template.jinja) and all verified dataset splits (rhedwan/halo-a11y-repair-dataset: sections, gemma4_rsft_r1, gemma4_offline_grpo_s2).",
  },
  {
    name: "White Circle",
    body: "Calibrated two M4 alt-text policy revisions on 24 labeled examples and replayed 91 validation rows; kept the 0.3 alt-text reward off because blind calibration falsely flagged known-good descriptions, leaving deterministic Chromium axe-core 4.14.1 + DOM structure as the sole training objective.",
  },
];

const materials = [
  ["google/gemma-4-26B-A4B-it", meta.base_sha.slice(0, 12), "Base MoE model (Apache 2.0)"],
  ["Halo", "1.3.0 (competition)", "SFT & offline GRPO trainer, streaming CPU LoRA merge"],
  ["axe-core", meta.axe_version, "Deterministic offline WCAG HTML rule engine"],
  ["Firecrawl Local", "0.1.1", "Worldwide public web corpus collection"],
  ["moonshotai/kimi-k2.5", "OpenRouter", "Frontier coding model baseline on 676 held-out rows"],
  [
    "Qwen/Qwen3-4B-Instruct-2507",
    "cdbee75f17c0",
    "Source of 624 M1-verified Stage-1 train rescues where base Gemma 4 had 0/8 passes",
  ],
  ["GSM8K & MMLU", "n=1,319 & n=570", "General-capability retention checks"],
];

export function Reproduce() {
  const [tab, setTab] = useState<"eval" | "train" | "openrouter">("eval");
  const [copied, setCopied] = useState("");

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(cmds[tab]);
      setCopied("Command copied to clipboard.");
    } catch {
      setCopied("Copy failed. Select the text manually.");
    }
    window.setTimeout(() => setCopied(""), 2500);
  };

  return (
    <section aria-labelledby="reproduce" className="py-16 border-t border-border">
      <SectionHeading
        id="reproduce"
        eyebrow="§6 · Reproduce & Compliance"
        title="Reproduce, platforms used & honest limits"
      >
        <p>
          An unauthenticated zero-token smoke run inside public <code>halo:hopper-1.3.0</code> on 1×
          Modal H200 loaded all public Hugging Face splits and scored{" "}
          <strong className="font-medium text-foreground">8/8 (100%)</strong> full repairs across 5
          unseen domains in 335.8 s including full model download.
        </p>
      </SectionHeading>

      <h3 className="text-lg font-semibold">How to reproduce</h3>
      <div className="card mt-3 overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border p-2">
          <Segmented
            label="Reproduction command"
            size="sm"
            value={tab}
            onChange={setTab}
            options={[
              { value: "eval", label: "Single-Command Eval" },
              { value: "train", label: "Two-Stage Halo Training" },
              { value: "openrouter", label: "OpenRouter Kimi K2.5" },
            ]}
          />
          <button
            type="button"
            onClick={copy}
            className="inline-flex items-center gap-1.5 rounded-md border border-border px-2.5 py-1 text-xs font-medium hover:bg-muted"
          >
            {copied.startsWith("Command") ? (
              <Check className="size-3.5" aria-hidden="true" />
            ) : (
              <Copy className="size-3.5" aria-hidden="true" />
            )}{" "}
            Copy
          </button>
        </div>
        <pre className="overflow-x-auto p-4 text-[0.78rem] leading-relaxed">
          <code>{cmds[tab]}</code>
        </pre>
        <p aria-live="polite" className="sr-only">
          {copied}
        </p>
      </div>

      <h3 id="platforms" className="mt-12 text-lg font-semibold scroll-mt-24">
        Platforms used
      </h3>
      <ul className="mt-3 grid gap-4 sm:grid-cols-2">
        {platforms.map((p) => (
          <li key={p.name} className="card p-4">
            <p className="font-semibold">{p.name}</p>
            <p className="mt-1 text-sm text-muted-foreground">{p.body}</p>
          </li>
        ))}
      </ul>

      <h3 className="mt-12 text-lg font-semibold">Third-party materials & pinned versions</h3>
      <div className="card mt-3 overflow-x-auto">
        <table className="w-full min-w-[32rem] text-sm tnum">
          <caption className="sr-only">
            Third-party models, tools, and datasets with pinned versions
          </caption>
          <thead>
            <tr className="border-b border-border text-left text-muted-foreground">
              <th scope="col" className="p-3 font-medium">
                Material
              </th>
              <th scope="col" className="p-3 font-medium">
                Version / Rev
              </th>
              <th scope="col" className="p-3 font-medium">
                Role
              </th>
            </tr>
          </thead>
          <tbody>
            {materials.map(([a, b, c]) => (
              <tr key={a} className="border-b border-border/60 last:border-0">
                <th scope="row" className="p-3 text-left font-normal">
                  <code>{a}</code>
                </th>
                <td className="p-3">
                  <code>{b}</code>
                </td>
                <td className="p-3 text-muted-foreground">{c}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <aside
        aria-labelledby="limits"
        className="mt-12 rounded-[10px] border border-foreground bg-card p-5 sm:p-6"
      >
        <h3 id="limits" className="text-lg font-semibold scroll-mt-24">
          Honest limitations
        </h3>
        <ul className="prose-w mt-3 list-disc space-y-2 pl-5 text-[0.95rem] text-foreground">
          <li>
            <strong>Shopify select-name bottleneck:</strong> 134 of 140 remaining greedy structure
            failures and 19 of 21 invalid HTML outputs come from a single unseen Shopify domain (
            <code>thepihut.com</code>, 266 test <code>select-name</code> rows vs only 36{" "}
            <code>select-name</code> prompts in the 3,111-row training split). Even so, locked Gemma
            4 raised <code>thepihut.com</code> 28× from 4/266 to 112/266.
          </li>
          <li>
            <strong>Sole domain regression:</strong> <code>cam.ac.uk</code> slipped by one section
            (10/10 to 9/10) from one <code>invalid_html</code> output; that exact example is shown
            in the Explorer above.
          </li>
          <li>
            <strong>Automated scope:</strong> <code>axe-core</code> detects roughly 57% of WCAG
            defects by volume and excludes color contrast, external CSS/JS runtime behavior, visual
            image understanding, and human screen-reader testing. Zero axe violations is necessary
            progress, not full WCAG conformance.
          </li>
          <li>
            <strong>M4 alt-text reward kept off:</strong> White Circle M4 calibration falsely
            flagged known-good alt descriptions, so alt-text quality beyond axe-core presence and
            the M1 empty-alt / generic-alt guards was not directly rewarded.
          </li>
        </ul>
      </aside>
    </section>
  );
}
