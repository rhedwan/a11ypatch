// PLACEHOLDER DATA. Mirrors the shape expected from results.json; replace every value
// with the real file before publishing. Headline KPIs come from the project brief.

export type RuleId =
  | "select-name"
  | "image-alt"
  | "link-name"
  | "button-name"
  | "label"
  | "frame-title"
  | "aria-input-field-name";

export interface RuleResult {
  rule: RuleId;
  n: number;
  greedy: { base: number; grpo: number; sft: number }; // full repairs (count)
  sampled: {
    base: { mean: number; std: number; pass4: number }; // fractions 0..1
    grpo: { mean: number; std: number; pass4: number };
    sft: { mean: number; std: number; pass4: number };
  };
}

export const isPlaceholder = true;

export const meta = {
  title: "Offline GRPO with Browser axe-core Verification for HTML Accessibility Repair",
  model: "rhedwan/qwen3-4b-a11y-repair-grpo",
  base: "Qwen/Qwen3-4B-Instruct-2507",
  baseSha: "cdbee75f17c01a7cc42f958dc650907174af0554",
  links: {
    model: "https://huggingface.co/rhedwan/qwen3-4b-a11y-repair-grpo",
    dataset: "https://huggingface.co/datasets/rhedwan/a11y-repair-sections",
    github: "https://github.com/rhedwan/a11y-repair-grpo",
    track: "https://whitecircle.ai",
  },
};

export const headline = {
  heldOut: { n: 676, domains: 23, base: 0.732, grpo: 0.837, net: 71, p: "5.90e-15" },
  m1: { base: 0.7356, grpo: 0.8406, delta: 0.105, ci: [0.0871, 0.1229] as [number, number] },
  structure: { base: 128, grpo: 46, change: -0.641 },
  general: {
    gsm8k: { n: 1319, base: 0.8999, grpo: 0.8931, deltaPp: -0.68, p: 0.34 },
    mmlu: { n: 570, base: 0.7105, grpo: 0.7053, deltaPp: -0.53, p: 0.69 },
  },
  sft: { fullRepair: 0.297, unchanged: 0.615 },
};

const s = (mean: number, std: number, pass4: number) => ({ mean, std, pass4 });

export const rules: RuleResult[] = [
  { rule: "select-name", n: 142, greedy: { base: 98, grpo: 128, sft: 30 }, sampled: { base: s(0.66, 0.031, 0.86), grpo: s(0.87, 0.018, 0.96), sft: s(0.22, 0.027, 0.41) } },
  { rule: "image-alt", n: 188, greedy: { base: 140, grpo: 155, sft: 70 }, sampled: { base: s(0.71, 0.024, 0.88), grpo: s(0.8, 0.019, 0.93), sft: s(0.35, 0.03, 0.55) } },
  { rule: "link-name", n: 164, greedy: { base: 121, grpo: 135, sft: 40 }, sampled: { base: s(0.7, 0.028, 0.87), grpo: s(0.8, 0.02, 0.92), sft: s(0.23, 0.025, 0.44) } },
  { rule: "button-name", n: 76, greedy: { base: 56, grpo: 63, sft: 25 }, sampled: { base: s(0.7, 0.04, 0.88), grpo: s(0.81, 0.03, 0.93), sft: s(0.31, 0.04, 0.52) } },
  { rule: "label", n: 58, greedy: { base: 44, grpo: 46, sft: 20 }, sampled: { base: s(0.73, 0.045, 0.9), grpo: s(0.77, 0.04, 0.91), sft: s(0.33, 0.05, 0.53) } },
  { rule: "frame-title", n: 24, greedy: { base: 20, grpo: 21, sft: 10 }, sampled: { base: s(0.8, 0.06, 0.92), grpo: s(0.85, 0.05, 0.96), sft: s(0.4, 0.07, 0.58) } },
  { rule: "aria-input-field-name", n: 24, greedy: { base: 16, grpo: 18, sft: 6 }, sampled: { base: s(0.63, 0.07, 0.83), grpo: s(0.72, 0.06, 0.88), sft: s(0.22, 0.06, 0.38) } },
];

export interface DomainResult { domain: string; country: string; n: number; base: number; grpo: number }

const d = (domain: string, country: string, n: number, gain: number): DomainResult => {
  const base = Math.round(n * 0.73);
  return { domain, country, n, base, grpo: base + gain };
};

export const domains: DomainResult[] = [
  d("gov.uk", "GB", 78, 12),
  d("bund.de", "DE", 42, 9),
  d("service-public.fr", "FR", 40, 8),
  d("canada.ca", "CA", 38, 7),
  d("gov.br", "BR", 36, 6),
  d("ekitistate.gov.ng", "NG", 30, 6),
  d("gob.mx", "MX", 34, 5),
  d("india.gov.in", "IN", 32, 4),
  d("australia.gov.au", "AU", 30, 4),
  d("gov.za", "ZA", 28, 3),
  d("kenya.go.ke", "KE", 28, 3),
  d("gov.pl", "PL", 26, 2),
  d("government.nl", "NL", 26, 2),
  d("gov.ie", "IE", 24, 0),
  d("regeringen.se", "SE", 24, 0),
  d("gov.ph", "PH", 22, 0),
  d("gov.sg", "SG", 22, 0),
  d("govt.nz", "NZ", 20, 0),
  d("gov.il", "IL", 20, 0),
  d("gov.gr", "GR", 18, 0),
  d("gov.pt", "PT", 16, 0),
  d("go.jp", "JP", 12, 0),
  d("gov.ee", "EE", 30, 0),
];

export interface Grade { a11y: number; structure: number; total: number }
export interface Output { html: string; violations: RuleId[]; structureOk: boolean; grade: Grade; note: string }
export interface Example {
  id: string;
  domain: string;
  rule: RuleId;
  outcome: "win" | "failure";
  original: { html: string; violations: RuleId[] };
  base: Output;
  grpo: Output;
}

export const examples: Example[] = [
  {
    id: "ex-1", domain: "ekitistate.gov.ng", rule: "select-name", outcome: "win",
    original: { html: `<form action="/search">\n  <select name="lga">\n    <option>Ado-Ekiti</option>\n    <option>Ikere</option>\n  </select>\n  <button type="submit">Go</button>\n</form>`, violations: ["select-name"] },
    base: { html: `<form action="/search">\n  <label>LGA</label>\n  <select name="lga">\n    <option>Ado-Ekiti</option>\n  </select>\n  <button type="submit">Go</button>\n</form>`, violations: ["select-name"], structureOk: false, grade: { a11y: 0, structure: 0, total: 0 }, note: "Unassociated label; dropped an <option>." },
    grpo: { html: `<form action="/search">\n  <select name="lga" aria-label="Local government area">\n    <option>Ado-Ekiti</option>\n    <option>Ikere</option>\n  </select>\n  <button type="submit">Go</button>\n</form>`, violations: [], structureOk: true, grade: { a11y: 1, structure: 1, total: 1 }, note: "Added one aria-label; structure preserved." },
  },
  {
    id: "ex-2", domain: "gov.uk", rule: "image-alt", outcome: "win",
    original: { html: `<a href="/benefits">\n  <img src="/img/benefits.png">\n  Benefits\n</a>`, violations: ["image-alt"] },
    base: { html: `<a href="/benefits">\n  <img src="/img/benefits.png" alt="Image of benefits icon">\n  Benefits overview\n</a>`, violations: [], structureOk: false, grade: { a11y: 1, structure: 0, total: 0.5 }, note: "Fixed rule but rewrote visible link text." },
    grpo: { html: `<a href="/benefits">\n  <img src="/img/benefits.png" alt="">\n  Benefits\n</a>`, violations: [], structureOk: true, grade: { a11y: 1, structure: 1, total: 1 }, note: "Decorative image marked alt=\"\"; text intact." },
  },
  {
    id: "ex-3", domain: "canada.ca", rule: "link-name", outcome: "win",
    original: { html: `<a href="https://x.com/canada">\n  <svg class="icon-x"></svg>\n</a>`, violations: ["link-name"] },
    base: { html: `<a href="https://x.com/canada">\n  <svg class="icon-x"></svg>\n</a>`, violations: ["link-name"], structureOk: true, grade: { a11y: 0, structure: 1, total: 0.5 }, note: "Returned input unchanged." },
    grpo: { html: `<a href="https://x.com/canada" aria-label="Government of Canada on X">\n  <svg class="icon-x" aria-hidden="true"></svg>\n</a>`, violations: [], structureOk: true, grade: { a11y: 1, structure: 1, total: 1 }, note: "Named the link; hid the decorative icon." },
  },
  {
    id: "ex-4", domain: "bund.de", rule: "button-name", outcome: "win",
    original: { html: `<button class="menu-toggle">\n  <span class="burger"></span>\n</button>`, violations: ["button-name"] },
    base: { html: `<button class="menu-toggle" title="">\n  <span class="burger"></span>\n</button>`, violations: ["button-name"], structureOk: true, grade: { a11y: 0, structure: 1, total: 0.5 }, note: "Empty title does not name the button." },
    grpo: { html: `<button class="menu-toggle" aria-label="Menü öffnen">\n  <span class="burger"></span>\n</button>`, violations: [], structureOk: true, grade: { a11y: 1, structure: 1, total: 1 }, note: "Label in page language." },
  },
  {
    id: "ex-5", domain: "gov.br", rule: "label", outcome: "failure",
    original: { html: `<div class="field">\n  <span>CPF</span>\n  <input type="text" name="cpf">\n</div>`, violations: ["label"] },
    base: { html: `<div class="field">\n  <label>CPF</label>\n  <input type="text" name="cpf">\n</div>`, violations: ["label"], structureOk: true, grade: { a11y: 0, structure: 1, total: 0.5 }, note: "Label not associated with the input." },
    grpo: { html: `<div class="field">\n  <label for="cpf">CPF</label>\n  <input type="text" name="cpf">\n</div>`, violations: ["label"], structureOk: false, grade: { a11y: 0, structure: 0, total: 0 }, note: "Failure: for= points at a missing id; <span> replaced." },
  },
  {
    id: "ex-6", domain: "india.gov.in", rule: "frame-title", outcome: "failure",
    original: { html: `<iframe src="https://maps.example/embed?q=delhi" width="600" height="400"></iframe>`, violations: ["frame-title"] },
    base: { html: `<iframe src="https://maps.example/embed?q=delhi" title="Map" width="600" height="400"></iframe>`, violations: [], structureOk: true, grade: { a11y: 1, structure: 1, total: 1 }, note: "Base fixed it." },
    grpo: { html: `<iframe src="https://maps.example/embed?q=delhi" title="Map of Delhi" width="600"></iframe>`, violations: [], structureOk: false, grade: { a11y: 1, structure: 0, total: 0.5 }, note: "Failure: dropped the height attribute." },
  },
];

export const ruleIds: RuleId[] = rules.map((r) => r.rule);
