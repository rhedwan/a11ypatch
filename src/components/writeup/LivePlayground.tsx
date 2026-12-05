import { useEffect, useMemo, useState } from "react";
import { AlertCircle, Check, Globe, Loader2, Play, ShieldCheck, Volume2, X } from "lucide-react";
import { DEMO_API_BASE, livePresets, meta } from "@/data/results";
import { extractScreenReaderDiff } from "@/lib/screenReader";
import { cn } from "@/lib/utils";
import { Badge, FilterPill, Segmented, SectionHeading } from "./ui";

type InputTab = "paste" | "url";
type RepairMode = "compare" | "locked";

interface ViolationNode {
  rule_id: string;
  html: string;
  target: string[];
}

interface ViolationSummary {
  total: number;
  by_rule: Record<string, number>;
  rules: string[];
  nodes: ViolationNode[];
}

interface AuditResponse {
  axe_version: string;
  violations: ViolationSummary;
  audit_ms: number;
}

interface FetchedSection {
  index: number;
  html: string;
  chars: number;
  violations: ViolationSummary;
}

interface PageSummary {
  total_failing_sections: number;
  returned_failing_sections: number;
  total_violations: number;
  by_rule: Record<string, number>;
  rules: string[];
  page_lang_issues: ViolationNode[];
}

interface FetchUrlResponse {
  url: string;
  domain: string;
  fetch_source: string;
  axe_version: string;
  candidate_sections_found: number;
  sections_scanned: number;
  page_summary?: PageSummary;
  failing_sections: FetchedSection[];
  elapsed_ms: number;
}

interface LiveArmResult {
  model: string;
  raw_response: string;
  repaired_html: string | null;
  grade: number;
  status: string;
  full_fix: boolean;
  parse_ok: boolean;
  structure_ok: boolean | null;
  structure_reasons: string[];
  violations_after_total: number | null;
  violations_after_rules: string[];
  new_violations: number | null;
  empty_alt_guard: boolean;
  prompt_tokens: number | null;
  completion_tokens: number | null;
  inference_ms: number | null;
}

interface RepairResponse {
  axe_version: string;
  mode: string;
  original: { html: string; violations: ViolationSummary };
  base?: LiveArmResult;
  locked?: LiveArmResult;
  total_ms: number;
}

const RULE_FIX_GUIDANCE: Record<string, string> = {
  "image-alt":
    'Add descriptive alt="..." from surrounding context (or alt="" if purely decorative).',
  "input-image-alt": 'Add alt="..." describing the image button action.',
  "role-img-alt": 'Add aria-label or aria-labelledby to the role="img" element.',
  "svg-img-alt": "Add an accessible <title> or aria-label to the SVG image.",
  "area-alt": "Add alt text describing the image-map <area> destination.",
  label: 'Associate a <label for="..."> or add aria-label / aria-labelledby to the form field.',
  "select-name": "Add aria-label or associate a <label> with the <select> dropdown.",
  "aria-input-field-name": "Add aria-label or aria-labelledby to the ARIA input control.",
  "link-name": "Add aria-label, visible link text, or alt text on a nested image inside <a>.",
  "button-name": "Add aria-label or descriptive text inside <button>.",
  "input-button-name": "Add a non-empty value or aria-label on the input button.",
  "frame-title": 'Add a descriptive title="..." attribute to the <iframe>.',
  "html-has-lang": 'Add a lang attribute (for example lang="en") to the page <html> tag.',
  "html-lang-valid": "Replace the <html> lang value with a valid BCP 47 language code.",
};

function ViolationNodesList({
  nodes,
  title = "Fixes needed in this section",
}: {
  nodes: ViolationNode[];
  title?: string;
}) {
  if (!nodes || nodes.length === 0) return null;
  return (
    <div className="mt-3 border-t border-border/70 pt-3">
      <p className="text-xs font-medium text-foreground">
        {title} ({nodes.length} element{nodes.length === 1 ? "" : "s"})
      </p>
      <ul className="mt-2 max-h-64 space-y-2 overflow-y-auto pr-1">
        {nodes.map((node, idx) => (
          <li
            key={`${node.rule_id}-${idx}`}
            className="rounded-md border border-border bg-card p-2.5 text-xs"
          >
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="fail">
                <X className="size-3" aria-hidden="true" /> {node.rule_id}
              </Badge>
              <span className="text-muted-foreground">
                {RULE_FIX_GUIDANCE[node.rule_id] ??
                  "Fix this WCAG violation without altering DOM structure."}
              </span>
            </div>
            {node.html && (
              <pre className="mt-1.5 overflow-x-auto rounded bg-muted/60 px-2 py-1 font-mono text-[0.72rem] text-foreground">
                <code>{node.html}</code>
              </pre>
            )}
            {node.target?.[0] && (
              <p className="mt-1 truncate font-mono text-[0.68rem] text-muted-foreground">
                Selector: {node.target[0]}
              </p>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

function DiffCode({ html, compareTo }: { html: string; compareTo: string }) {
  const ref = new Set(compareTo.split("\n").map((l) => l.trim()));
  const lines = html.split("\n");
  const cur = new Set(lines.map((l) => l.trim()));
  const removed = compareTo.split("\n").filter((l) => !cur.has(l.trim()));
  return (
    <pre className="max-h-72 overflow-auto rounded-md border border-border bg-muted/50 p-3 text-[0.76rem] leading-relaxed">
      <code>
        {lines.map((l, i) => {
          const added = !ref.has(l.trim());
          return (
            <span key={i} className={cn("block whitespace-pre", added && "bg-pass-tint text-pass")}>
              <span aria-hidden="true" className="select-none pr-2 text-muted-foreground">
                {added ? "+" : " "}
              </span>
              {added && <span className="sr-only">added: </span>}
              {l}
            </span>
          );
        })}
        {removed.map((l, i) => (
          <span
            key={`r${i}`}
            className="block whitespace-pre bg-fail-tint text-fail line-through decoration-1"
          >
            <span aria-hidden="true" className="select-none pr-2">
              −
            </span>
            <span className="sr-only">removed: </span>
            {l}
          </span>
        ))}
      </code>
    </pre>
  );
}

function LiveArmCard({
  title,
  tone,
  arm,
  originalHtml,
}: {
  title: string;
  tone: "baseline" | "grpo";
  arm: LiveArmResult;
  originalHtml: string;
}) {
  const displayHtml = arm.repaired_html ?? arm.raw_response;
  const srChanges = useMemo(
    () => (arm.repaired_html ? extractScreenReaderDiff(originalHtml, arm.repaired_html) : []),
    [originalHtml, arm.repaired_html],
  );

  return (
    <div
      className={cn(
        "card min-w-0 p-4 border-t-4",
        tone === "grpo" ? "border-t-grpo" : "border-t-baseline",
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h4 className="font-semibold text-foreground">{title}</h4>
        <span className="font-mono text-xs text-muted-foreground tnum">
          grade {arm.grade.toFixed(2)}
          {arm.inference_ms ? ` · ${(arm.inference_ms / 1000).toFixed(1)}s` : ""}
        </span>
      </div>

      <div className="mt-2 flex flex-wrap gap-1.5">
        {arm.full_fix ? (
          <Badge tone="pass">
            <Check className="size-3" aria-hidden="true" /> Full repair (0 violations)
          </Badge>
        ) : (
          <Badge tone="fail">
            <X className="size-3" aria-hidden="true" />{" "}
            {arm.violations_after_total === null
              ? arm.status
              : `${arm.violations_after_total} violation${arm.violations_after_total === 1 ? "" : "s"} left`}
          </Badge>
        )}
        <Badge tone={arm.structure_ok ? "pass" : "fail"}>
          {arm.structure_ok ? (
            <Check className="size-3" aria-hidden="true" />
          ) : (
            <X className="size-3" aria-hidden="true" />
          )}
          {arm.structure_ok ? "DOM structure intact" : "DOM structure broken"}
        </Badge>
        {arm.empty_alt_guard && <Badge tone="sft">empty-alt penalty (0.60)</Badge>}
      </div>

      <div className="mt-3">
        <DiffCode html={displayHtml} compareTo={originalHtml} />
      </div>

      {arm.structure_reasons.length > 0 && (
        <p className="mt-2 text-xs text-fail">
          Structure check: {arm.structure_reasons.slice(0, 3).join("; ")}
        </p>
      )}

      {srChanges.length > 0 && (
        <div className="mt-3 rounded-md border border-border bg-muted/40 p-3">
          <p className="flex items-center gap-1.5 text-xs font-medium text-foreground">
            <Volume2 className="size-3.5" aria-hidden="true" /> Screen reader announcement preview
          </p>
          <ul className="mt-2 space-y-1 text-xs">
            {srChanges.map((c, idx) => (
              <li key={idx} className="font-mono">
                <span className="text-fail line-through">"{c.before}"</span>{" "}
                <span aria-hidden="true" className="text-muted-foreground">
                  →
                </span>{" "}
                <span className="text-pass">"{c.after}"</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export function LivePlayground() {
  const [tab, setTab] = useState<InputTab>("paste");
  const [mode, setMode] = useState<RepairMode>("compare");
  const [html, setHtml] = useState(livePresets[0]?.html ?? "");
  const [urlInput, setUrlInput] = useState("https://www.thejournal.ie/");
  const [urlRuleFilter, setUrlRuleFilter] = useState<string>("all");
  const [selectedSectionIdx, setSelectedSectionIdx] = useState<number>(0);
  const [apiOnline, setApiOnline] = useState<"checking" | "online" | "offline">("checking");
  const [auditRes, setAuditRes] = useState<AuditResponse | null>(null);
  const [fetchRes, setFetchRes] = useState<FetchUrlResponse | null>(null);
  const [repairRes, setRepairRes] = useState<RepairResponse | null>(null);
  const [busy, setBusy] = useState<null | "audit" | "fetch" | "repair">(null);
  const [elapsed, setElapsed] = useState(0);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetch(`${DEMO_API_BASE}/health`)
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d) => {
        if (active) setApiOnline(d?.ok ? "online" : "offline");
      })
      .catch(() => {
        if (active) setApiOnline("offline");
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!busy) {
      setElapsed(0);
      return;
    }
    const start = Date.now();
    const id = window.setInterval(() => setElapsed(Math.floor((Date.now() - start) / 1000)), 500);
    return () => window.clearInterval(id);
  }, [busy]);

  const visibleSections = useMemo(() => {
    if (!fetchRes) return [];
    if (urlRuleFilter === "all") return fetchRes.failing_sections;
    return fetchRes.failing_sections.filter((s) => s.violations.rules.includes(urlRuleFilter));
  }, [fetchRes, urlRuleFilter]);

  const activeFetchedSection = useMemo(() => {
    if (!fetchRes) return null;
    return (
      visibleSections.find((s) => s.index === selectedSectionIdx) ?? visibleSections[0] ?? null
    );
  }, [fetchRes, visibleSections, selectedSectionIdx]);

  async function runAudit(targetHtml = html) {
    setError(null);
    setBusy("audit");
    setRepairRes(null);
    try {
      const r = await fetch(`${DEMO_API_BASE}/audit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ html: targetHtml, task_type: "section" }),
      });
      const body = await r.json();
      if (!r.ok) throw new Error(body.detail || `HTTP ${r.status}`);
      setAuditRes(body);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Audit failed.");
    } finally {
      setBusy(null);
    }
  }

  async function runFetchUrl() {
    setError(null);
    setBusy("fetch");
    setFetchRes(null);
    setAuditRes(null);
    setRepairRes(null);
    setUrlRuleFilter("all");
    setSelectedSectionIdx(0);
    try {
      const r = await fetch(`${DEMO_API_BASE}/fetch-url`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: urlInput, max_sections: 50 }),
      });
      const body: FetchUrlResponse = await r.json();
      if (!r.ok)
        throw new Error((body as unknown as { detail?: string }).detail || `HTTP ${r.status}`);
      setFetchRes(body);
      if (body.failing_sections?.length > 0) {
        setHtml(body.failing_sections[0]!.html);
        setSelectedSectionIdx(body.failing_sections[0]!.index);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not fetch and scan URL.");
    } finally {
      setBusy(null);
    }
  }

  async function runRepair(targetHtml = html) {
    setError(null);
    setBusy("repair");
    setRepairRes(null);
    try {
      const r = await fetch(`${DEMO_API_BASE}/repair`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ html: targetHtml, mode, task_type: "section" }),
      });
      const body = await r.json();
      if (!r.ok) throw new Error(body.detail || `HTTP ${r.status}`);
      setRepairRes(body);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Live repair request failed.");
    } finally {
      setBusy(null);
    }
  }

  return (
    <section aria-labelledby="playground" className="py-16 border-t border-border">
      <SectionHeading
        id="playground"
        eyebrow="§1 · Live Model Demo"
        title="Live Gemma 4 side-by-side playground"
      >
        <p>
          Runs sandboxed Chromium{" "}
          <code className="text-sm text-foreground">axe-core {meta.axe_version}</code>{" "}
          (network-isolated for safety & determinism) and live{" "}
          <code className="text-sm text-foreground">{meta.base}</code> vs{" "}
          <code className="text-sm text-foreground">{meta.model}</code> on Modal H200 GPUs
          (scale-to-zero when idle; first cold boot takes ~2–3 min for 51.6 GB bfloat16 MoE weights,
          then repairs run in ~10–25 s).
        </p>
      </SectionHeading>

      <div className="card p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Segmented
            label="Input mode"
            value={tab}
            onChange={setTab}
            options={[
              { value: "paste", label: "Paste HTML" },
              {
                value: "url",
                label: (
                  <span className="inline-flex items-center gap-1.5">
                    <Globe className="size-3.5" aria-hidden="true" /> Audit Live URL (Firecrawl)
                  </span>
                ),
              },
            ]}
          />
          <div className="flex flex-wrap items-center gap-2">
            <Badge
              tone={apiOnline === "online" ? "pass" : apiOnline === "offline" ? "fail" : "neutral"}
            >
              {apiOnline === "online"
                ? "Modal API live · Sandboxed axe-core 4.14.1"
                : apiOnline === "checking"
                  ? "Checking Modal API…"
                  : "Modal API unreachable"}
            </Badge>
          </div>
        </div>

        {tab === "url" ? (
          <div className="mt-5 space-y-4">
            <div className="flex flex-col gap-2 sm:flex-row">
              <label htmlFor="live-url-input" className="sr-only">
                Public website URL to audit
              </label>
              <input
                id="live-url-input"
                type="url"
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                placeholder="https://example.org"
                className="flex-1 rounded-md border border-input bg-background px-3 py-2 font-mono text-sm"
              />
              <button
                type="button"
                disabled={busy !== null}
                onClick={runFetchUrl}
                className="inline-flex items-center justify-center gap-1.5 rounded-md bg-foreground px-4 py-2 text-sm font-medium text-background hover:bg-foreground/90 disabled:opacity-50"
              >
                {busy === "fetch" ? (
                  <>
                    <Loader2 className="size-4 animate-spin" aria-hidden="true" /> Auditing full
                    page ({elapsed}s)…
                  </>
                ) : (
                  <>
                    <Globe className="size-4" aria-hidden="true" /> Audit Entire Page
                  </>
                )}
              </button>
            </div>

            {fetchRes && (
              <div className="rounded-md border border-border bg-muted/40 p-4" aria-live="polite">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <p className="text-sm text-foreground">
                    Audited <code className="font-mono">{fetchRes.domain}</code> via{" "}
                    <code className="font-mono">{fetchRes.fetch_source}</code> in{" "}
                    <span className="tnum">{(fetchRes.elapsed_ms / 1000).toFixed(1)}s</span>:{" "}
                    <strong className="tnum">
                      {fetchRes.page_summary?.total_violations ??
                        fetchRes.failing_sections.reduce((acc, s) => acc + s.violations.total, 0)}
                    </strong>{" "}
                    HTML WCAG violations across{" "}
                    <strong className="tnum">
                      {fetchRes.page_summary?.total_failing_sections ??
                        fetchRes.failing_sections.length}
                    </strong>{" "}
                    failing sections ({fetchRes.sections_scanned} of{" "}
                    {fetchRes.candidate_sections_found} extracted sections scanned).
                  </p>
                  <span className="text-[0.7rem] text-muted-foreground">
                    14 HTML-only rules (excludes CSS color-contrast)
                  </span>
                </div>

                {fetchRes.page_summary?.page_lang_issues &&
                  fetchRes.page_summary.page_lang_issues.length > 0 && (
                    <div className="mt-3 rounded-md border border-fail/30 bg-fail-tint/60 p-2.5 text-xs">
                      <p className="font-medium text-fail">Page-level document fix needed:</p>
                      {fetchRes.page_summary.page_lang_issues.map((item, i) => (
                        <p key={i} className="mt-1 text-foreground">
                          <code className="font-mono">{item.rule_id}</code>:{" "}
                          {RULE_FIX_GUIDANCE[item.rule_id]}
                        </p>
                      ))}
                    </div>
                  )}

                {fetchRes.page_summary && fetchRes.page_summary.rules.length > 0 && (
                  <div
                    className="mt-3 flex flex-wrap gap-1.5"
                    role="group"
                    aria-label="Filter failing sections by WCAG rule"
                  >
                    <FilterPill
                      active={urlRuleFilter === "all"}
                      onClick={() => setUrlRuleFilter("all")}
                    >
                      All failing ({fetchRes.failing_sections.length})
                    </FilterPill>
                    {fetchRes.page_summary.rules
                      .filter((r) => !r.startsWith("html-"))
                      .map((r) => (
                        <FilterPill
                          key={r}
                          active={urlRuleFilter === r}
                          onClick={() => setUrlRuleFilter(r)}
                        >
                          <span className="font-mono text-xs">{r}</span> (
                          {fetchRes.page_summary?.by_rule[r]})
                        </FilterPill>
                      ))}
                  </div>
                )}

                {visibleSections.length > 0 ? (
                  <>
                    <ul className="mt-3 grid max-h-60 gap-2 overflow-y-auto pr-1 sm:grid-cols-2 lg:grid-cols-3">
                      {visibleSections.map((sec) => {
                        const isSelected = activeFetchedSection?.index === sec.index;
                        return (
                          <li key={sec.index}>
                            <button
                              type="button"
                              aria-pressed={isSelected}
                              onClick={() => {
                                setSelectedSectionIdx(sec.index);
                                setHtml(sec.html);
                                setAuditRes(null);
                                setRepairRes(null);
                              }}
                              className={cn(
                                "w-full rounded-md border p-2.5 text-left text-xs transition-colors",
                                isSelected
                                  ? "border-foreground bg-card"
                                  : "border-border bg-background hover:bg-card",
                              )}
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-medium text-foreground">
                                  Section #{sec.index + 1}
                                </span>
                                <span className="font-mono text-[0.68rem] text-muted-foreground tnum">
                                  {sec.violations.total} issue
                                  {sec.violations.total === 1 ? "" : "s"} · {sec.chars}c
                                </span>
                              </div>
                              <span className="mt-1.5 flex flex-wrap gap-1">
                                {sec.violations.rules.map((r) => (
                                  <Badge key={r} tone="fail">
                                    {r} ({sec.violations.by_rule[r]})
                                  </Badge>
                                ))}
                              </span>
                            </button>
                          </li>
                        );
                      })}
                    </ul>

                    {activeFetchedSection && (
                      <ViolationNodesList
                        nodes={activeFetchedSection.violations.nodes}
                        title={`All fixes needed in Section #${activeFetchedSection.index + 1}`}
                      />
                    )}
                  </>
                ) : (
                  <p className="mt-2 text-sm text-pass">
                    No target HTML WCAG violations detected in scanned sections.
                  </p>
                )}
              </div>
            )}
          </div>
        ) : (
          <div
            className="mt-5 flex flex-wrap items-center gap-2"
            role="group"
            aria-label="Example HTML snippets"
          >
            <span className="text-xs text-muted-foreground">Presets:</span>
            {livePresets.map((p) => (
              <FilterPill
                key={p.id}
                active={html === p.html}
                onClick={() => {
                  setHtml(p.html);
                  setAuditRes(null);
                  setRepairRes(null);
                }}
              >
                {p.label}{" "}
                <span className="font-mono text-xs text-muted-foreground">({p.rule})</span>
              </FilterPill>
            ))}
          </div>
        )}

        <div className="mt-4">
          <label
            htmlFor="live-html-textarea"
            className="block text-xs font-medium text-muted-foreground"
          >
            HTML section (audited in sandboxed Chromium with axe-core 4.14.1, up to 12 KB)
          </label>
          <textarea
            id="live-html-textarea"
            rows={7}
            value={html}
            onChange={(e) => setHtml(e.target.value)}
            spellCheck={false}
            className="mt-1.5 w-full rounded-md border border-input bg-muted/30 p-3 font-mono text-xs leading-relaxed text-foreground"
          />
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <Segmented
            label="Live repair models"
            size="sm"
            value={mode}
            onChange={setMode}
            options={[
              { value: "compare", label: "Side-by-side: Base vs Locked Gemma 4" },
              { value: "locked", label: "Locked Gemma 4 only" },
            ]}
          />

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={busy !== null || !html.trim()}
              onClick={() => runAudit()}
              className="inline-flex items-center gap-1.5 rounded-md border border-border bg-card px-3.5 py-2 text-sm font-medium text-foreground hover:bg-muted disabled:opacity-50"
            >
              {busy === "audit" ? (
                <>
                  <Loader2 className="size-4 animate-spin" aria-hidden="true" /> Auditing…
                </>
              ) : (
                <>
                  <ShieldCheck className="size-4" aria-hidden="true" /> Audit with axe-core (~1s)
                </>
              )}
            </button>
            <button
              type="button"
              disabled={busy !== null || !html.trim()}
              onClick={() => runRepair()}
              className="inline-flex items-center gap-1.5 rounded-md bg-foreground px-4 py-2 text-sm font-medium text-background hover:bg-foreground/90 disabled:opacity-50"
            >
              {busy === "repair" ? (
                <>
                  <Loader2 className="size-4 animate-spin" aria-hidden="true" /> Running on Modal
                  H200 ({elapsed}s)…
                </>
              ) : (
                <>
                  <Play className="size-4" aria-hidden="true" /> Repair Live with Gemma 4
                </>
              )}
            </button>
          </div>
        </div>

        {busy === "repair" && elapsed >= 6 && (
          <p role="status" aria-live="polite" className="mt-3 text-xs text-muted-foreground">
            Waking scale-to-zero Modal H200 vLLM containers (51.6 GB bfloat16 MoE) — cold start
            takes ~2–3 min on the first call; warm repairs finish in ~10–25 s.
          </p>
        )}

        {error && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2 rounded-md border border-fail/30 bg-fail-tint p-3 text-sm text-fail"
          >
            <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        {auditRes && !repairRes && (
          <div className="mt-5 rounded-md border border-border bg-muted/40 p-4" aria-live="polite">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm font-medium text-foreground">
                Sandboxed Chromium (axe-core {auditRes.axe_version}): {auditRes.violations.total}{" "}
                target violation{auditRes.violations.total === 1 ? "" : "s"}
              </p>
              <span className="font-mono text-xs text-muted-foreground tnum">
                {auditRes.audit_ms} ms
              </span>
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {auditRes.violations.total === 0 ? (
                <Badge tone="pass">
                  <Check className="size-3" aria-hidden="true" /> 0 target WCAG violations
                </Badge>
              ) : (
                auditRes.violations.rules.map((r) => (
                  <Badge key={r} tone="fail">
                    <X className="size-3" aria-hidden="true" /> {r} (
                    {auditRes.violations.by_rule[r]})
                  </Badge>
                ))
              )}
            </div>
            <ViolationNodesList nodes={auditRes.violations.nodes} />
          </div>
        )}

        {repairRes && (
          <div className="mt-6 space-y-4" aria-live="polite">
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-4 text-xs text-muted-foreground">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-medium text-foreground">Baseline violations:</span>
                {repairRes.original.violations.total === 0 ? (
                  <Badge tone="pass">0 violations</Badge>
                ) : (
                  repairRes.original.violations.rules.map((r) => (
                    <Badge key={r} tone="fail">
                      {r} ({repairRes.original.violations.by_rule[r]})
                    </Badge>
                  ))
                )}
              </div>
              <span className="font-mono tnum">
                End-to-end {(repairRes.total_ms / 1000).toFixed(1)}s · Sandboxed axe-core{" "}
                {repairRes.axe_version}
              </span>
            </div>

            {repairRes.original.violations.nodes.length > 0 && (
              <div className="rounded-md border border-border bg-muted/30 p-3">
                <ViolationNodesList
                  nodes={repairRes.original.violations.nodes}
                  title="Violations targeted in this repair"
                />
              </div>
            )}

            <div
              className={cn(
                "grid gap-4",
                repairRes.base && repairRes.locked ? "lg:grid-cols-2" : "grid-cols-1",
              )}
            >
              {repairRes.base && (
                <LiveArmCard
                  title="Base google/gemma-4-26B-A4B-it"
                  tone="baseline"
                  arm={repairRes.base}
                  originalHtml={repairRes.original.html}
                />
              )}
              {repairRes.locked && (
                <LiveArmCard
                  title="Post-Trained A11yPatch Gemma 4 (Locked)"
                  tone="grpo"
                  arm={repairRes.locked}
                  originalHtml={repairRes.original.html}
                />
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
