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

export interface TrainingSample {
  sample_index: number;
  stage: "stage1_rsft" | "stage2_grpo";
  id: string;
  domain: string;
  rules: string[];
  source: string;
  before_html: string;
  repaired_html: string;
  rejected_html?: string;
  grade: number;
  rejected_grade?: number;
}

export const isPlaceholder = false;

export const DEMO_API_BASE =
  "https://adesolaridwan2003--a11ypatch-gemma4-demo-demoapi-web.us-east.modal.run";

export const meta = bundle.meta;
export const headline = bundle.headline;
export const ablations = bundle.ablations as AblationRun[];
export const rules = bundle.by_rule as RuleResult[];
export const domains = bundle.by_domain as DomainResult[];
export const examples = bundle.examples as Example[];
export const trainingSamples = bundle.training_samples as TrainingSample[];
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
