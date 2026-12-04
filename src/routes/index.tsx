import { createFileRoute } from "@tanstack/react-router";
import { meta } from "@/data/results";
import { Hero } from "@/components/writeup/Hero";
import { Method } from "@/components/writeup/Method";
import { Results } from "@/components/writeup/Results";
import { Explorer } from "@/components/writeup/Explorer";
import { Reproduce } from "@/components/writeup/Reproduce";

const title = "Offline GRPO for HTML Accessibility Repair · White Circle Halo";
const description = "Research writeup and evaluation explorer: Qwen3-4B trained with offline GRPO and a browser axe-core verifier to repair real-world WCAG violations.";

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
  ["method", "Method"],
  ["results", "Results"],
  ["explorer", "Explorer"],
  ["reproduce", "Reproduce"],
  ["platforms", "Platforms"],
  ["limits", "Limitations"],
] as const;

function Index() {
  return (
    <div className="min-h-screen overflow-x-clip">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-foreground focus:px-4 focus:py-2 focus:text-background">
        Skip to main content
      </a>
      <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur-sm">
        <div className="mx-auto flex h-14 max-w-[1400px] items-center justify-between gap-4 px-4 sm:px-6">
          <span className="truncate font-mono text-sm">{meta.model}</span>
          <nav aria-label="Sections" className="hidden md:max-[1199px]:block">
            <ul className="flex gap-4 text-sm">{toc.slice(1, 5).map(([id, l]) => <li key={id}><a href={`#${id}`} className="text-muted-foreground hover:text-foreground">{l}</a></li>)}</ul>
          </nav>
        </div>
      </header>
      <div className="mx-auto max-w-[1400px] px-4 sm:px-6 min-[1200px]:grid min-[1200px]:grid-cols-[11rem_minmax(0,1fr)] min-[1200px]:gap-12">
        <nav aria-label="Table of contents" className="hidden min-[1200px]:block">
          <div className="sticky top-24 pt-12">
            <p className="font-mono text-xs uppercase tracking-widest text-muted-foreground">Contents</p>
            <ol className="mt-3 space-y-2 border-l border-border text-sm">
              {toc.map(([id, l]) => <li key={id}><a href={`#${id}`} className="-ml-px block border-l border-transparent pl-3 text-muted-foreground hover:border-primary hover:text-foreground">{l}</a></li>)}
            </ol>
          </div>
        </nav>
        <main id="main" tabIndex={-1} className="min-w-0 pt-12 focus:outline-hidden">
          <Hero />
          <Method />
          <Results />
          <Explorer />
          <Reproduce />
        </main>
      </div>
      <footer className="border-t border-border">
        <div className="mx-auto flex max-w-[1400px] flex-wrap gap-x-6 gap-y-2 px-4 py-8 text-sm text-muted-foreground sm:px-6">
          <span>Team lead: @rhedwan</span>
          <a href={meta.links.model} className="underline underline-offset-4 hover:text-foreground">Hugging Face</a>
          <a href={meta.links.github} className="underline underline-offset-4 hover:text-foreground">GitHub</a>
          <a href={meta.links.track} className="underline underline-offset-4 hover:text-foreground">Competition track (ft-hf)</a>
        </div>
      </footer>
    </div>
  );
}
