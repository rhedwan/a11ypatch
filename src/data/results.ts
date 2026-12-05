import bundle from "./gemma4Data.json";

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
  base: number;
  kimi: number;
  locked: number;
  base_mean_grade: number;
  kimi_mean_grade: number;
  locked_mean_grade: number;
}

export interface DomainResult {
  domain: string;
  country: string;
  n: number;
  base: number;
  kimi: number;
  locked: number;
  base_mean_grade: number;
  kimi_mean_grade: number;
  locked_mean_grade: number;
}

export interface AblationRun {
  id: string;
  label: string;
  shortLabel: string;
  stage: string;
  full_fixes: number;
  rows: number;
  structure_failures: number;
  paired: string;
  p: string;
  wall_s: number;
  note: string;
}

export interface ArmOutput {
  html: string;
  grade: number;
  status: string;
  full_fix: boolean;
  structure_ok: boolean | null;
  parse_ok: boolean;
  after_total: number | null;
}

export interface Example {
  id: string;
  full_id: string;
  domain: string;
  country: string;
  rule: RuleId;
  rules: string[];
  outcome: "win" | "failure";
  note: string;
  original: {
    html: string;
    violations: string[];
    violation_nodes: number;
  };
  base: ArmOutput;
  kimi: ArmOutput;
  locked: ArmOutput;
}

export const isPlaceholder = false;

export const DEMO_API_BASE =
  "https://adesolaridwan2003--a11ypatch-gemma4-demo-demoapi-web.us-east.modal.run";

export const meta = bundle.meta;
export const headline = bundle.headline;

export const problemStats = {
  webaimFailPct: 95.9,
  webaimErrorsPerPage: 56.1,
  webaimYoYIncreasePct: 10.1,
  webaimSourceUrl: "https://webaim.org/projects/million/",
  paperArxivId: "arXiv:2605.27716",
  paperFullFixUnderPct: 26,
  paperStructureDriftPct: 30,
  paperRetryCostIncreasePct: 52,
  webaimErrorElementRatio: 26,
  webaimTopSixSharePct: 96,
  webaimTopSixYears: 7,
} as const;

// Who the problem affects. Each figure carries its own source.
export const peopleStats = [
  {
    id: "disability",
    value: "1.3 billion",
    label: "people live with a significant disability",
    detail: "16% of the world, or 1 in 6 people.",
    source: "WHO, 2026",
    url: "https://www.who.int/news-room/fact-sheets/detail/disability-and-health",
  },
  {
    id: "vision",
    value: "2.2 billion",
    label: "people have a near or distance vision impairment",
    detail: "At least 1 billion of these cases are preventable or not yet treated.",
    source: "WHO, 2026",
    url: "https://www.who.int/news-room/fact-sheets/detail/blindness-and-visual-impairment",
  },
  {
    id: "nigeria",
    value: "35.1 million",
    label: "persons with disabilities live in Nigeria",
    detail: "Estimate from the National Commission for Persons with Disabilities.",
    source: "NCPWD via TheCable",
    url: "https://www.thecable.ng/35m-people-living-with-disabilities-in-nigeria-says-ncpwd/",
  },
] as const;

// WebAIM Million 2026: the six failure types that hold 96% of detected errors.
// `rules` lists the axe-core rules that A11yPatch trains on for that failure type.
export const webaimTopFailures = [
  { failure: "Low-contrast text", pct: 83.9, rules: [] },
  { failure: "Images with no alt text", pct: 53.1, rules: ["image-alt"] },
  {
    failure: "Form fields with no label",
    pct: 51.0,
    rules: ["label", "select-name", "aria-input-field-name"],
  },
  { failure: "Empty links", pct: 46.3, rules: ["link-name"] },
  { failure: "Empty buttons", pct: 30.6, rules: ["button-name"] },
  { failure: "Page language not set", pct: 13.5, rules: [] },
] as const satisfies readonly { failure: string; pct: number; rules: readonly RuleId[] }[];

// How Firecrawl Local collected the corpus (a11y-repair-rl/data/evidence/firecrawl-worldwide-growth.json).
export const collectionStats = {
  firecrawlVersion: "0.1.1",
  firecrawlCloudCredits: 0,
  axeVersion: "4.14.1",
  axeAudits: 74815,
  sectionCandidates: 105108,
  failingBeforeDedup: 6334,
  verifiedRows: 3878,
  sectionMinChars: 300,
  sectionMaxChars: 6000,
  crossSplitDomainConflicts: 0,
  crossSplitIdenticalPrompts: 0,
  nigeriaPages: 43,
  nigeriaTrainRows: 177,
  sectorPages: [
    { sector: "News", pages: 500 },
    { sector: "Government", pages: 103 },
    { sector: "University", pages: 70 },
    { sector: "NGO", pages: 59 },
    { sector: "Banking", pages: 37 },
    { sector: "Online store", pages: 27 },
    { sector: "Small business", pages: 17 },
  ],
  topCountries: [
    { code: "NG", name: "Nigeria", pages: 43 },
    { code: "US", name: "United States", pages: 42 },
    { code: "GB", name: "United Kingdom", pages: 29 },
    { code: "CA", name: "Canada", pages: 26 },
    { code: "KR", name: "South Korea", pages: 23 },
    { code: "NL", name: "Netherlands", pages: 23 },
  ],
} as const;

export const corpusStats = {
  pages: 813,
  domains: 183,
  countries: 68,
  sectionsTotal: 3878,
  trainRows: 3111,
  valRows: 91,
  valParseableCeiling: 87,
  testRows: 676,
  stage1VerifiedRows: 2775,
  stage1WallSec: 635,
  stage1TrainPass8Before: 0.7036,
  stage1TrainPass8After: 0.9434,
  stage2Groups: 657,
  stage2Steps: 329,
  zeroPassBasePrompts: 916,
  totalRollouts: 49776,
} as const;

export const templateParityStats = {
  stockGradStart: 0.41,
  stockGradPeak: 50.82,
  stockKlMean: 0.6757,
  alignedGradMin: 0.09,
  alignedGradMax: 0.13,
  alignedKlMean: 0.0167,
  testLeaks: 0,
} as const;

const ABLATION_DISPLAY: Record<string, { shortLabel: string; note: string }> = {
  base: {
    shortLabel: "Base G4",
    note: "Broke HTML structure on 19 of 87 parseable rows.",
  },
  grpo_r1: {
    shortLabel: "GRPO R1",
    note: "501 on-policy groups stalled because 916 train prompts had zero base passes.",
  },
  grpo_r1b: {
    shortLabel: "GRPO R1b",
    note: "MoE expert LoRA scored two rows below attention LoRA.",
  },
  grpo_r2: {
    shortLabel: "GRPO R2",
    note: "1,108 off-policy groups moved slowly under probability weighting.",
  },
  rsft_r1: {
    shortLabel: "Stage 1 SFT",
    note: "2,775 verified fixes raised train pass@8 from 70.4% to 94.3%.",
  },
  rsft_grpo_r1: {
    shortLabel: "Locked S2",
    note: "657 fresh groups reached 84 of 87 parseable rows with zero regressions.",
  },
};

const EXAMPLE_NOTES: Record<string, string> = {
  b03eee5866b4:
    "Nigerian state portal. Locked Gemma 4 fixed the button with intact HTML. Base Gemma 4 broke structure.",
  "4b54cb84841d":
    "Shopify selector. Locked Gemma 4 added aria-label without editing options. Base Gemma 4 and Kimi K2.5 broke structure.",
  "279857f30910":
    "Irish news card. Locked Gemma 4 named the link from context. Base Gemma 4 and Kimi K2.5 broke structure.",
  e5073df32e76:
    "Image alt repair. Locked Gemma 4 kept every node intact. Base Gemma 4 and Kimi K2.5 broke structure.",
  c8521b9cca20:
    "Icon button. Locked Gemma 4 named the button without editing markup. Base Gemma 4 and Kimi K2.5 broke structure.",
  c1a116f9073f:
    "Form input. Locked Gemma 4 added a label without editing form tags. Base Gemma 4 and Kimi K2.5 broke structure.",
  "0efbe45de363":
    "Multilingual news site. Locked Gemma 4 kept text and tags intact. Base Gemma 4 and Kimi K2.5 rewrote nodes.",
  "7c1c5e43897d":
    "Embedded iframe. Locked Gemma 4 added a title attribute. Kimi K2.5 broke structure.",
  "8ebb8e8e6f56":
    "Sole domain regression on cam.ac.uk (10 to 9 of 10). Locked Gemma 4 returned invalid HTML.",
  ea2d74300b4d:
    "Remaining Shopify bottleneck on thepihut.com. Locked Gemma 4 broke structure on this selector.",
};

export const ablations: AblationRun[] = bundle.ablations.map((run) => ({
  ...run,
  shortLabel: ABLATION_DISPLAY[run.id]?.shortLabel ?? run.label,
  note: ABLATION_DISPLAY[run.id]?.note ?? run.note,
}));

export const rules = bundle.by_rule as RuleResult[];
export const domains = bundle.by_domain as DomainResult[];
export const examples: Example[] = (bundle.examples as Example[]).map((ex) => ({
  ...ex,
  note: EXAMPLE_NOTES[ex.id] ?? ex.note,
}));
export const ruleIds: RuleId[] = rules.map((r) => r.rule);

export const livePresets = [
  {
    id: "preset-thejournal",
    label: "thejournal.ie (IE)",
    rule: "link-name",
    html: examples[2]?.original.html ?? "",
  },
  {
    id: "preset-ekitistate",
    label: "ekitistate.gov.ng (NG)",
    rule: "button-name",
    html: examples[0]?.original.html ?? "",
  },
  {
    id: "preset-thepihut",
    label: "thepihut.com (GB)",
    rule: "select-name",
    html: examples[1]?.original.html ?? "",
  },
];
