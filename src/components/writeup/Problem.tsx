import { ExternalLink } from "lucide-react";
import {
  peopleStats,
  problemStats as p,
  rules,
  webaimTopFailures,
  type RuleId,
} from "@/data/results";
import { CodeBlock } from "./CodeBlock";
import { Badge, SectionHeading } from "./ui";

const heardExamples = [
  {
    failure: "No alt text on an image",
    broken: `<img src="/media/IMG_2041.jpg">`,
    brokenHeard: "Image. IMG underscore 2041 dot jpg.",
    fixed: `<img src="/media/IMG_2041.jpg"\n     alt="Governor opens a new health center">`,
    fixedHeard: "Governor opens a new health center. Image.",
  },
  {
    failure: "No label on a form field",
    broken: `<input type="text" name="bvn">`,
    brokenHeard: "Edit text.",
    fixed: `<label for="bvn">Bank Verification Number</label>\n<input type="text" id="bvn" name="bvn">`,
    fixedHeard: "Bank Verification Number. Edit text.",
  },
  {
    failure: "Empty link",
    broken: `<a href="/news/4417">\n  <i class="icon-arrow"></i>\n</a>`,
    brokenHeard: "Link. Link. Link.",
    fixed: `<a href="/news/4417" aria-label="Read the full story">\n  <i class="icon-arrow"></i>\n</a>`,
    fixedHeard: "Read the full story. Link.",
  },
  {
    failure: "Empty button",
    broken: `<button>\n  <svg>...</svg>\n</button>`,
    brokenHeard: "Button.",
    fixed: `<button aria-label="Search">\n  <svg aria-hidden="true">...</svg>\n</button>`,
    fixedHeard: "Search. Button.",
  },
];

function testTotals(ruleIds: readonly RuleId[]) {
  const rows = rules.filter((r) => ruleIds.includes(r.rule));
  return {
    n: rows.reduce((s, r) => s + r.n, 0),
    base: rows.reduce((s, r) => s + r.base, 0),
    locked: rows.reduce((s, r) => s + r.locked, 0),
  };
}

const notCoveredReason: Record<string, string> = {
  "Low-contrast text":
    "Not covered. Contrast depends on the CSS, and the model sees only the HTML.",
  "Page language not set":
    "Not trained. The live URL audit in the demo reports a missing or wrong page language.",
};

export function Problem() {
  return (
    <section aria-labelledby="problem" className="py-14 border-t border-border">
      <SectionHeading id="problem" eyebrow="01 · The Problem" title="Broken HTML locks people out">
        <p>
          People who cannot see the screen use a screen reader. A screen reader reads the code of
          the page aloud. People who cannot use a mouse move through the page with a keyboard or a
          switch device. Both tools work only when the HTML is correct. When it is not correct, the
          page is unusable for them.
        </p>
      </SectionHeading>

      <h3 className="text-lg font-semibold text-foreground">Who this affects</h3>
      <ul className="mt-4 grid gap-3 sm:grid-cols-3">
        {peopleStats.map((s) => (
          <li key={s.id} className="card flex flex-col p-5">
            <p className="text-3xl font-semibold text-foreground tnum">{s.value}</p>
            <p className="mt-1 text-sm font-medium text-foreground">{s.label}</p>
            <p className="mt-2 text-xs text-muted-foreground">{s.detail}</p>
            <a
              href={s.url}
              target="_blank"
              rel="noreferrer"
              className="mt-auto inline-flex items-center gap-1 pt-4 text-xs text-muted-foreground underline underline-offset-4 hover:text-foreground"
            >
              Source: {s.source} <ExternalLink className="size-3" aria-hidden="true" />
              <span className="sr-only">(opens in new tab)</span>
            </a>
          </li>
        ))}
      </ul>

      <h3 className="mt-12 text-lg font-semibold text-foreground">What a screen reader says</h3>
      <p className="prose-w mt-2 text-sm text-muted-foreground">
        These four failures are the ones A11yPatch learns to repair. Each card shows the broken
        HTML, what the user hears, and the same element after a repair.
      </p>
      <ul className="mt-4 grid gap-3 md:grid-cols-2">
        {heardExamples.map((ex) => (
          <li key={ex.failure} className="card flex min-w-0 flex-col gap-3 p-4 sm:p-5">
            <h4 className="text-base font-semibold text-foreground">{ex.failure}</h4>
            <div className="min-w-0">
              <div className="mb-1.5 flex items-center gap-2">
                <Badge tone="fail">Broken</Badge>
              </div>
              <CodeBlock code={ex.broken} language="html" compact maxHeightClass="max-h-32" />
              <p className="mt-2 text-sm text-foreground">
                <span className="text-muted-foreground">The user hears: </span>
                <q>{ex.brokenHeard}</q>
              </p>
            </div>
            <div className="min-w-0 border-t border-border pt-3">
              <div className="mb-1.5 flex items-center gap-2">
                <Badge tone="pass">Repaired</Badge>
              </div>
              <CodeBlock code={ex.fixed} language="html" compact maxHeightClass="max-h-32" />
              <p className="mt-2 text-sm text-foreground">
                <span className="text-muted-foreground">The user hears: </span>
                <q>{ex.fixedHeard}</q>
              </p>
            </div>
          </li>
        ))}
      </ul>

      <h3 className="mt-12 text-lg font-semibold text-foreground">How big the problem is</h3>
      <p className="prose-w mt-2 text-sm text-muted-foreground">
        WebAIM scanned the top one million home pages in February 2026. Six failure types make up{" "}
        {p.webaimTopSixSharePct}% of all detected errors. They are the same six for{" "}
        {p.webaimTopSixYears} years in a row.
      </p>

      <dl className="mt-4 grid gap-3 sm:grid-cols-3">
        <div className="card p-4">
          <dt className="text-xs text-muted-foreground">Home pages with detected failures</dt>
          <dd className="mt-1 text-2xl font-semibold text-fail tnum">{p.webaimFailPct}%</dd>
        </div>
        <div className="card p-4">
          <dt className="text-xs text-muted-foreground">Average errors on one home page</dt>
          <dd className="mt-1 text-2xl font-semibold text-foreground tnum">
            {p.webaimErrorsPerPage}
          </dd>
        </div>
        <div className="card p-4">
          <dt className="text-xs text-muted-foreground">Page elements with an error</dt>
          <dd className="mt-1 text-2xl font-semibold text-foreground tnum">
            1 in {p.webaimErrorElementRatio}
          </dd>
        </div>
      </dl>

      <div className="card mt-4 overflow-x-auto p-4 sm:p-5">
        <table className="w-full min-w-[40rem] text-sm tnum">
          <caption className="sr-only">
            The six most common accessibility failures on the top one million home pages, and what
            A11yPatch does about each one
          </caption>
          <thead>
            <tr className="border-b border-border text-left text-muted-foreground">
              <th scope="col" className="py-2 pr-3 font-medium">
                Failure
              </th>
              <th scope="col" className="py-2 pr-3 font-medium">
                Share of home pages
              </th>
              <th scope="col" className="py-2 font-medium">
                A11yPatch on the 676 held-out test sections
              </th>
            </tr>
          </thead>
          <tbody>
            {webaimTopFailures.map((f) => {
              const covered = f.rules.length > 0;
              const t = covered ? testTotals(f.rules) : null;
              return (
                <tr key={f.failure} className="border-b border-border last:border-0 align-top">
                  <th scope="row" className="py-3 pr-3 text-left font-medium text-foreground">
                    {f.failure}
                  </th>
                  <td className="py-3 pr-3">
                    <div className="flex items-center gap-2.5">
                      <div className="h-2 w-28 shrink-0 overflow-hidden rounded-full bg-muted">
                        <div className="h-full bg-fail" style={{ width: `${f.pct}%` }} />
                      </div>
                      <span className="text-foreground">{f.pct.toFixed(1)}%</span>
                    </div>
                  </td>
                  <td className="py-3">
                    {t ? (
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge tone="pass">Trained</Badge>
                        <span className="text-foreground">
                          {t.base} → {t.locked} of {t.n} repaired
                        </span>
                        <span className="font-mono text-[11px] text-muted-foreground">
                          {f.rules.join(", ")}
                        </span>
                      </div>
                    ) : (
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge tone="neutral">Not trained</Badge>
                        <span className="text-muted-foreground">{notCoveredReason[f.failure]}</span>
                      </div>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        <p className="mt-3 text-xs text-muted-foreground">
          Numbers before the arrow are Base Gemma 4. Numbers after the arrow are A11yPatch. Source:{" "}
          <a
            href={p.webaimSourceUrl}
            target="_blank"
            rel="noreferrer"
            className="underline underline-offset-4 hover:text-foreground"
          >
            WebAIM Million 2026
          </a>
          .
        </p>
      </div>
    </section>
  );
}
