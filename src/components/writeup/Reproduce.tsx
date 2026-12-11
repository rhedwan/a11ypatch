import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { corpusStats as c, headline as h, meta } from "@/data/results";
import { CodeBlock } from "./CodeBlock";
import { Badge, Segmented, SectionHeading } from "./ui";

const cmds = {
  eval: `# Single-command zero-token evaluation in halo:hopper-1.3.0 (1x H200)
python a11y-repair-rl/eval/score_model.py \\
  --model ${meta.model} \\
  --dataset ${meta.dataset} \\
  --split test --seed 42 \\
  --grader-url https://grader.rhedwan.com \\
  --output-dir /tmp/a11y-eval`,
  train: `# Two-stage Gemma 4 26B-A4B pipeline on Modal H200
cd a11y-repair-rl
python scripts/modal_gemma4_rollouts.py rollouts --name gemma4-grpo-r1 --mode full --gpu-shards 2 --grade-shards 4
python scripts/modal_gemma4_sft.py all --name gemma4-rsft-r1 --gemma-rollout-run gemma4-grpo-r1 --config configs/sft_rsft_gemma4_26b_a4b.yaml
python scripts/modal_gemma4_rollouts.py rollouts --name gemma4-rsft-grpo-r1 --mode full --model-volume halo-a11y-gemma4-grpo --model-path runs/gemma4-rsft-r1/merged --model-id a11y/gemma4-rsft-grpo-r1 --gpu-shards 2 --grade-shards 4
python scripts/modal_gemma4_train.py all --name gemma4-rsft-grpo-r1 --rollout-run gemma4-rsft-grpo-r1 --config configs/grpo_offline_gemma4_rsft_stage2.yaml --base-volume halo-a11y-gemma4-grpo --base-path runs/gemma4-rsft-r1/merged`,
  openrouter: `# Frontier baseline via OpenRouter + offline Modal Chromium M1 grading
cd a11y-repair-rl
python scripts/modal_m7_openrouter.py \\
  --model moonshotai/kimi-k2.5 \\
  --name openrouter-kimi-k2.5-test-01 \\
  --workers 16 --max-tokens 4096 --disable-reasoning`,
};

const platforms = [
  {
    name: "Modal",
    stat: `1x to 2x H200 · ${c.totalRollouts.toLocaleString("en-US")} rollouts`,
    body: "Ran all Gemma 4 rollouts, five Halo training runs, test and GSM8K/MMLU evaluations, offline Chromium grading, and this live API.",
  },
  {
    name: "Firecrawl",
    stat: `${c.pages} pages · ${c.countries} countries`,
    body: "Firecrawl Local 0.1.1 collected all 3,878 broken HTML sections with zero cloud credits and powers the live URL audit tab.",
  },
  {
    name: "OpenRouter",
    stat: `Kimi K2.5 · 676 rows · $${h.cost_per_1k.kimi_total_usd.toFixed(2)}`,
    body: `Ran moonshotai/kimi-k2.5 on all 676 test sections (${h.cost_per_1k.kimi_prompt_tokens.toLocaleString("en-US")} input and ${h.cost_per_1k.kimi_completion_tokens.toLocaleString("en-US")} output tokens) for the frontier baseline.`,
  },
  {
    name: "Lovable",
    stat: "Live site · GitHub sync",
    body: "Hosts this public writeup, result charts, diff explorer, and live H200 demo from github.com/rhedwan/a11ypatch.",
  },
  {
    name: "Hugging Face",
    stat: "51.6 GB model · 3 splits",
    body: "Hosts the merged Gemma 4 checkpoint (stock chat_template.jinja) and all public train, validation, and test datasets.",
  },
  {
    name: "White Circle",
    stat: "M4 calibrated · kept off",
    body: "Calibrated two M4 alt-text policies on 24 labeled rows. Blind tests flagged valid descriptions, so training stayed purely browser-verified.",
  },
];

const limits = [
  "One unseen Shopify store (thepihut.com) causes 134 of 140 remaining structure breaks because training held only 36 select-name prompts. Locked Gemma 4 still lifted it from 4 to 112 of 266.",
  "One unseen domain regressed by one section. cam.ac.uk moved from 10 of 10 to 9 of 10 from one invalid HTML output.",
  "Automated axe-core checks catch about 57% of accessibility defects and skip color contrast, external CSS, JavaScript, and screen-reader testing.",
  "White Circle M4 alt-text scoring stayed off after blind calibration flagged valid descriptions. Training used deterministic browser and DOM rules only.",
];

export function Reproduce() {
  const [tab, setTab] = useState<"eval" | "train" | "openrouter">("eval");
  const [copied, setCopied] = useState("");

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(cmds[tab]);
      setCopied("Command copied.");
    } catch {
      setCopied("Copy failed. Select the text manually.");
    }
    window.setTimeout(() => setCopied(""), 2500);
  };

  return (
    <section aria-labelledby="reproduce" className="py-14 border-t border-border">
      <SectionHeading
        id="reproduce"
        eyebrow="07 · Reproduce & Stack"
        title="Reproduce, platforms used, and limits"
      >
        <p>
          A zero-token smoke run inside public <code>halo:hopper-1.3.0</code> on 1x Modal H200
          scored 8 of 8 full repairs across 5 unseen domains in 335.8 seconds.
        </p>
      </SectionHeading>

      <div className="card min-w-0 max-w-full overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border p-2.5">
          <Segmented
            label="Reproduction command"
            size="sm"
            value={tab}
            onChange={setTab}
            options={[
              { value: "eval", label: "Eval (1 command)" },
              { value: "train", label: "Two-Stage Training" },
              { value: "openrouter", label: "Kimi K2.5 Baseline" },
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
        <CodeBlock
          code={cmds[tab]}
          language="bash"
          maxHeightClass="max-h-96"
          className="rounded-none border-0 bg-transparent p-4"
        />
        <p aria-live="polite" className="sr-only">
          {copied}
        </p>
      </div>

      <h3 id="platforms" className="mt-10 text-lg font-semibold text-foreground scroll-mt-24">
        Platforms used
      </h3>
      <ul className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {platforms.map((p) => (
          <li key={p.name} className="card flex flex-col p-4">
            <div className="flex items-center justify-between gap-2">
              <p className="font-semibold text-foreground">{p.name}</p>
              <Badge tone="neutral">{p.stat}</Badge>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{p.body}</p>
          </li>
        ))}
      </ul>

      <aside
        aria-labelledby="limits"
        className="mt-10 rounded-[10px] border border-foreground/80 bg-card p-5 sm:p-6"
      >
        <h3 id="limits" className="text-lg font-semibold text-foreground scroll-mt-24">
          Honest limits
        </h3>
        <ul className="prose-w mt-3 list-disc space-y-2 pl-5 text-sm text-foreground">
          {limits.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      </aside>
    </section>
  );
}
