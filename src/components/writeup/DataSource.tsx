import { ExternalLink } from "lucide-react";
import { collectionStats as s, corpusStats as c, meta } from "@/data/results";
import { SectionHeading } from "./ui";

const fmt = (n: number) => n.toLocaleString("en-US");

const steps = [
  {
    n: "01",
    title: "Choose public sites",
    stat: `${c.domains} sites`,
    body: `We chose sites from 7 sectors in ${c.countries} countries. A list of spare sites replaced sites that block collection.`,
  },
  {
    n: "02",
    title: "Collect with Firecrawl",
    stat: `${fmt(c.pages)} pages`,
    body: `Firecrawl Local ${s.firecrawlVersion} fetched the raw HTML of each page. It obeyed robots.txt and crawl delays. JavaScript rendering and the cloud fallback were off.`,
  },
  {
    n: "03",
    title: "Cut pages into sections",
    stat: `${fmt(s.sectionCandidates)} sections`,
    body: `The builder removed scripts and styles. Then it cut each page into sections of ${s.sectionMinChars} to ${fmt(s.sectionMaxChars)} characters.`,
  },
  {
    n: "04",
    title: "Audit in Chromium",
    stat: `${fmt(s.failingBeforeDedup)} failing`,
    body: `axe-core ${s.axeVersion} audited each section in a sandboxed Chromium with no network access. It ran ${fmt(s.axeAudits)} audits.`,
  },
  {
    n: "05",
    title: "Remove copies, split by site",
    stat: `${fmt(s.verifiedRows)} kept`,
    body: `All sections from one site go into one split. No test site appears in training. ${s.crossSplitDomainConflicts} sites and ${s.crossSplitIdenticalPrompts} prompts are shared across splits.`,
  },
];

export function DataSource() {
  const maxSector = Math.max(...s.sectorPages.map((x) => x.pages));
  const maxCountry = Math.max(...s.topCountries.map((x) => x.pages));

  return (
    <section aria-labelledby="data" className="py-14 border-t border-border">
      <SectionHeading
        id="data"
        eyebrow="02 · The Data"
        title="Real broken HTML from the public web, collected with Firecrawl"
      >
        <p>
          We did not write broken HTML by hand. Firecrawl Local collected {fmt(c.pages)} public
          pages from {c.domains} sites in {c.countries} countries. Each training and test example is
          a section of a real page with a real accessibility failure. The collection used{" "}
          {s.firecrawlCloudCredits} Firecrawl cloud credits because Firecrawl Local ran on Modal CPU
          machines.
        </p>
      </SectionHeading>

      <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { k: "Public pages", v: fmt(c.pages) },
          { k: "Sites", v: fmt(c.domains) },
          { k: "Countries", v: fmt(c.countries) },
          { k: "Verified examples", v: fmt(c.sectionsTotal) },
        ].map((x) => (
          <div key={x.k} className="card p-4">
            <dt className="text-xs text-muted-foreground">{x.k}</dt>
            <dd className="mt-1 text-2xl font-semibold text-foreground tnum">{x.v}</dd>
          </div>
        ))}
      </dl>

      <h3 className="mt-10 text-lg font-semibold text-foreground">From web page to example</h3>
      <ol className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {steps.map((st) => (
          <li key={st.n} className="card flex flex-col p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-xs text-muted-foreground">{st.n}</span>
              <span className="font-mono text-xs font-semibold text-foreground tnum">
                {st.stat}
              </span>
            </div>
            <h4 className="mt-1.5 text-base font-semibold text-foreground">{st.title}</h4>
            <p className="mt-1 text-xs text-muted-foreground">{st.body}</p>
          </li>
        ))}
      </ol>

      <div className="mt-4 grid gap-3 lg:grid-cols-2">
        <figure className="card p-4 sm:p-5">
          <figcaption className="text-sm font-semibold text-foreground">Pages by sector</figcaption>
          <ul className="mt-3 space-y-2 text-xs tnum">
            {s.sectorPages.map((x) => (
              <li key={x.sector} className="grid grid-cols-[7.5rem_1fr_2.5rem] items-center gap-2">
                <span className="text-foreground">{x.sector}</span>
                <span className="h-2 overflow-hidden rounded-full bg-muted" aria-hidden="true">
                  <span
                    className="block h-full rounded-full bg-foreground/70"
                    style={{ width: `${(x.pages / maxSector) * 100}%` }}
                  />
                </span>
                <span className="text-right text-muted-foreground">{x.pages}</span>
              </li>
            ))}
          </ul>
        </figure>

        <figure className="card p-4 sm:p-5">
          <figcaption className="text-sm font-semibold text-foreground">
            Pages by country (top 6 of {c.countries})
          </figcaption>
          <ul className="mt-3 space-y-2 text-xs tnum">
            {s.topCountries.map((x) => (
              <li key={x.code} className="grid grid-cols-[7.5rem_1fr_2.5rem] items-center gap-2">
                <span className="text-foreground">{x.name}</span>
                <span className="h-2 overflow-hidden rounded-full bg-muted" aria-hidden="true">
                  <span
                    className="block h-full rounded-full bg-foreground/70"
                    style={{ width: `${(x.pages / maxCountry) * 100}%` }}
                  />
                </span>
                <span className="text-right text-muted-foreground">{x.pages}</span>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-xs text-muted-foreground">
            Nigeria has the most pages. Its sites give {s.nigeriaTrainRows} training examples, and
            the Nigerian state portal ekitistate.gov.ng is a test site that training never saw.
          </p>
        </figure>
      </div>

      <p className="prose-w mt-6 text-sm text-muted-foreground">
        Firecrawl also runs the Audit Live URL tab in the{" "}
        <a href="#playground" className="text-foreground underline underline-offset-4">
          live demo
        </a>
        . If you enter a public URL, the demo collects the page and lists up to 50 failing sections.
        You can then send one section to the model for repair.{" "}
        <a
          href={meta.links.dataset}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1 text-foreground underline underline-offset-4"
        >
          Browse the dataset on Hugging Face <ExternalLink className="size-3" aria-hidden="true" />
          <span className="sr-only">(opens in new tab)</span>
        </a>
      </p>
    </section>
  );
}
