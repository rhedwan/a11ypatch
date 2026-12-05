import { createFileRoute } from "@tanstack/react-router";
import { meta } from "@/data/results";
import { Hero } from "@/components/writeup/Hero";
import { LivePlayground } from "@/components/writeup/LivePlayground";
import { Method } from "@/components/writeup/Method";
import { Results } from "@/components/writeup/Results";
import { Explorer } from "@/components/writeup/Explorer";
import { DatasetInspector } from "@/components/writeup/DatasetInspector";
import { Reproduce } from "@/components/writeup/Reproduce";

const title = "A11yPatch · Gemma 4 26B-A4B Browser-Verified RL for HTML Accessibility Repair";
const description =
  "White Circle Halo Competition (ft-gemma): two-stage verified ReST-SFT and offline GRPO on google/gemma-4-26B-A4B-it doubles held-out WCAG repairs (37.9% to 75.7%, 97.6% across 22 unseen domains) and beats OpenRouter frontier Kimi K2.5 (+264/-3, p=2.68e-74).";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const toc = [
  ["title", "Overview"],
  ["playground", "Live Demo"],
  ["method", "Method & Ablations"],
  ["results", "676-Row Results"],
  ["explorer", "Held-Out Diffs"],
  ["dataset-inspector", "100 Training Rows"],
  ["reproduce", "Reproduce"],
  ["platforms", "Platforms Used"],
  ["limits", "Limitations"],
] as const;

function Index() {
  return (
    <div className="min-h-screen overflow-x-clip bg-shell p-2.5">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-foreground focus:px-4 focus:py-2 focus:text-background"
      >
        Skip to main content
      </a>

      <header className="sticky top-2.5 z-40 rounded-[10px] bg-background">
        <div className="mx-auto flex h-14 max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="font-semibold tracking-tight text-foreground">{meta.name}</span>
            <span aria-hidden="true" className="text-muted-foreground">
              /
            </span>
            <span className="truncate font-mono text-xs text-muted-foreground">{meta.model}</span>
          </div>
          <nav aria-label="Sections" className="hidden md:max-[1199px]:block">
            <ul className="flex gap-4 text-sm">
              {toc.slice(1, 6).map(([id, l]) => (
                <li key={id}>
                  <a href={`#${id}`} className="text-muted-foreground hover:text-foreground">
                    {l}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </header>

      <div className="mx-auto max-w-[1440px] min-[1200px]:grid min-[1200px]:grid-cols-[13.5rem_minmax(0,1fr)] min-[1200px]:gap-2.5">
        <nav aria-label="Table of contents" className="hidden min-[1200px]:block">
          <div className="sticky top-[5.25rem] mt-2.5 rounded-[10px] bg-background p-5">
            <p className="text-xs text-muted-foreground">Contents</p>
            <ol className="mt-3 space-y-2 border-l border-border text-sm">
              {toc.map(([id, l]) => (
                <li key={id}>
                  <a
                    href={`#${id}`}
                    className="-ml-px block border-l border-transparent pl-3 text-muted-foreground hover:border-foreground hover:text-foreground"
                  >
                    {l}
                  </a>
                </li>
              ))}
            </ol>
          </div>
        </nav>

        <main
          id="main"
          tabIndex={-1}
          className="mt-2.5 min-w-0 rounded-[10px] bg-background px-5 pt-10 sm:px-8 focus:outline-hidden"
        >
          <Hero />
          <LivePlayground />
          <Method />
          <Results />
          <Explorer />
          <DatasetInspector />
          <Reproduce />
        </main>
      </div>

      <footer className="mt-2.5 rounded-[10px] bg-background">
        <div className="mx-auto flex max-w-[1440px] flex-wrap gap-x-6 gap-y-2 px-4 py-8 text-sm text-muted-foreground sm:px-6">
          <span className="font-medium text-foreground">Team lead: {meta.team_lead}</span>
          <a
            href={meta.links.model}
            target="_blank"
            rel="noreferrer"
            className="underline underline-offset-4 hover:text-foreground"
          >
            Gemma 4 Checkpoint (HF)
          </a>
          <a
            href={meta.links.dataset}
            target="_blank"
            rel="noreferrer"
            className="underline underline-offset-4 hover:text-foreground"
          >
            Verified Dataset (HF)
          </a>
          <a
            href={meta.links.lovable_repo}
            target="_blank"
            rel="noreferrer"
            className="underline underline-offset-4 hover:text-foreground"
          >
            Lovable GitHub Repo
          </a>
          <a
            href={meta.links.halo_fork}
            target="_blank"
            rel="noreferrer"
            className="underline underline-offset-4 hover:text-foreground"
          >
            Halo Submission Repo ({meta.track})
          </a>
        </div>
      </footer>
    </div>
  );
}
