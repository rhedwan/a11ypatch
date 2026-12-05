import { ArrowDown, ExternalLink, Play } from "lucide-react";
import { headline as h, meta } from "@/data/results";
import { Badge } from "./ui";

function Kpi({
  label,
  from,
  to,
  delta,
  sub,
  tone = "pass",
}: {
  label: string;
  from: string;
  to: string;
  delta: string;
  sub: string;
  tone?: "pass" | "neutral" | "grpo";
}) {
  return (
    <div className="card p-5">
      <h3 className="text-sm font-medium text-muted-foreground">{label}</h3>
      <p className="mt-3 flex flex-wrap items-baseline gap-x-2 tnum">
        <span className="text-base text-muted-foreground line-through decoration-1">{from}</span>
        <span aria-hidden="true" className="text-muted-foreground">
          →
        </span>
        <span className="sr-only">to</span>
        <span className="text-3xl font-semibold text-grpo">{to}</span>
      </p>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <Badge tone={tone}>{delta}</Badge>
        <span className="text-xs text-muted-foreground tnum">{sub}</span>
      </div>
    </div>
  );
}

export function Hero() {
  const baseRate = (h.base_full_fixes / h.rows) * 100;
  const lockedRate = (h.locked_full_fixes / h.rows) * 100;
  const kimiRate = (h.kimi_full_fixes / h.rows) * 100;
  const gsm = h.general.gsm8k;
  const mmlu = h.general.mmlu;

  const links = [
    { href: meta.links.model, label: "Gemma 4 Checkpoint (HF)" },
    { href: meta.links.dataset, label: "Verified Dataset (HF)" },
    { href: meta.links.lovable_repo, label: "Lovable GitHub Repo" },
    { href: meta.links.halo_fork, label: "Halo Submission Repo" },
  ];

  return (
    <section aria-labelledby="title" className="pb-16">
      <ul className="flex flex-wrap gap-2" aria-label="Submission metadata">
        {[
          "White Circle Halo Competition",
          `Track: ${meta.track}`,
          "Model: Gemma 4 26B-A4B",
          `Team lead: ${meta.team_lead}`,
        ].map((t) => (
          <li
            key={t}
            className="rounded-full border border-border bg-card px-3 py-1 text-xs font-medium text-muted-foreground"
          >
            {t}
          </li>
        ))}
      </ul>

      <h1 id="title" className="mt-6 max-w-[26ch] text-[2rem] sm:text-[2.5rem] text-foreground">
        A11yPatch: Two-stage verified RL for HTML accessibility repair on Gemma 4 26B-A4B
      </h1>

      <div className="prose-w mt-6 space-y-3 text-muted-foreground">
        <p>
          Base <code className="text-sm text-foreground">{meta.base}</code> and frontier{" "}
          <code className="text-sm text-foreground">moonshotai/kimi-k2.5</code> both know WCAG
          rules, yet break HTML structure on 57.8% and 61.4% of real web sections. Post-training
          Gemma 4 with Halo in two stages — verified ReST-SFT followed by on-policy offline GRPO
          rewarded by offline Chromium{" "}
          <code className="text-sm text-foreground">axe-core {meta.axe_version}</code> — doubles
          held-out repairs from 37.9% to 75.7% (<span className="tnum">512/676</span>), reaches{" "}
          <strong className="font-medium text-foreground">97.6%</strong> (
          <span className="tnum">400/410</span>) across the 22 unseen domains outside{" "}
          <code className="text-sm text-foreground">thepihut.com</code>, and lifts{" "}
          <span className="tnum">pass@4</span> from 39.6% to{" "}
          <strong className="font-medium text-foreground">93.0%</strong>.
        </p>
        <p>
          Against OpenRouter frontier{" "}
          <code className="text-sm text-foreground">moonshotai/kimi-k2.5</code> on the same 676
          sections, locked Gemma 4 (4B active parameters) wins{" "}
          <strong className="font-medium text-foreground tnum">+264 / -3</strong> paired sections
          (McNemar <span className="tnum">p = {h.mcnemar_vs_kimi}</span>) while cutting structure
          failures by 66.3% and running at{" "}
          <span className="tnum">${h.cost_per_1k.gemma4_greedy_h200.toFixed(2)}</span> vs{" "}
          <span className="tnum">${h.cost_per_1k.kimi_openrouter.toFixed(2)}</span> per 1,000
          sections, with zero forgetting on GSM8K or 57-subject MMLU.
        </p>
      </div>

      <nav
        aria-label="Project links"
        className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm font-medium"
      >
        <a
          href="#playground"
          className="inline-flex items-center gap-1.5 rounded-md bg-foreground px-3.5 py-2 text-background hover:bg-foreground/90"
        >
          <Play className="size-3.5" aria-hidden="true" /> Try Live Gemma 4 Demo
        </a>
        {links.map((l) => (
          <a
            key={l.href}
            href={l.href}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 text-foreground underline underline-offset-4 hover:text-foreground"
          >
            {l.label} <ExternalLink className="size-3.5" aria-hidden="true" />
            <span className="sr-only">(opens in new tab)</span>
          </a>
        ))}
        <a
          href="#explorer"
          className="inline-flex items-center gap-1 text-foreground underline underline-offset-4"
        >
          Held-Out Diffs <ArrowDown className="size-3.5" aria-hidden="true" />
        </a>
      </nav>

      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Kpi
          label="Held-out full repairs (676 rows)"
          from={`${baseRate.toFixed(1)}%`}
          to={`${lockedRate.toFixed(1)}%`}
          delta={`+${h.gained_vs_base} / -${h.lost_vs_base}`}
          sub={`p = ${h.mcnemar_vs_base} · 97.6% on 22 domains`}
        />
        <Kpi
          label="vs Frontier Kimi K2.5 (OpenRouter)"
          from={`${kimiRate.toFixed(1)}%`}
          to={`${lockedRate.toFixed(1)}%`}
          delta={`+${h.gained_vs_kimi} / -${h.lost_vs_kimi}`}
          sub={`p = ${h.mcnemar_vs_kimi} · $${h.cost_per_1k.kimi_openrouter.toFixed(2)} → $${h.cost_per_1k.gemma4_greedy_h200.toFixed(2)}/1k`}
        />
        <Kpi
          label="4× sampled pass@4 (temp=1.0)"
          from={`${(h.sampled_temp1.base_pass4 * 100).toFixed(1)}%`}
          to={`${(h.sampled_temp1.locked_pass4 * 100).toFixed(1)}%`}
          delta={`+${((h.sampled_temp1.locked_pass4 - h.sampled_temp1.base_pass4) * 100).toFixed(1)} pp`}
          sub="629/676 repaired · 16/23 domains at 100%"
        />
        <div className="card p-5">
          <h3 className="text-sm font-medium text-muted-foreground">General capability</h3>
          <dl className="mt-3 space-y-1 tnum">
            <div className="flex justify-between gap-2">
              <dt className="font-mono text-sm">GSM8K</dt>
              <dd className="text-xl font-semibold text-grpo">
                +{(gsm.delta * 100).toFixed(2)} pp
              </dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="font-mono text-sm">MMLU</dt>
              <dd className="text-xl font-semibold text-grpo">
                +{(mmlu.delta * 100).toFixed(2)} pp
              </dd>
            </div>
          </dl>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <Badge tone="pass">Zero forgetting</Badge>
            <span className="text-xs text-muted-foreground tnum">96.82% · 75.09%</span>
          </div>
        </div>
      </div>
    </section>
  );
}
