export type Verdict = "correct" | "partly-correct" | "wrong";

export const VERDICTS: { value: Verdict; label: string }[] = [
  { value: "correct", label: "Correct" },
  { value: "partly-correct", label: "Partly correct" },
  { value: "wrong", label: "Wrong" },
];

export const ERROR_CATEGORIES = [
  "Wrong price",
  "Wrong stock",
  "Wrong sizing",
  "Delivery",
  "Returns",
  "Compatibility",
  "Product recommendation",
  "Policy",
  "Other",
  "None",
] as const;

export type ErrorCategory = (typeof ERROR_CATEGORIES)[number];

export const ASSISTANT_SUGGESTIONS = [
  "ChatGPT",
  "Gemini",
  "Claude",
  "Perplexity",
  "Copilot",
  "Meta AI",
];

export interface TestRecord {
  id: string;
  store: string;
  storeUrl: string;
  assistant: string;
  question: string;
  answer: string;
  verdict: Verdict;
  category: ErrorCategory;
  /** 1 (minor) to 5 (could cost the store a sale or cause a return). */
  severity: number;
  notes: string;
  evidenceUrl: string;
  /** ISO date, yyyy-mm-dd */
  date: string;
  /** True for the clearly-labelled seed records shipped with the MVP. */
  demo?: boolean;
}

export type TestRecordInput = Omit<TestRecord, "id" | "demo">;

export function verdictLabel(verdict: Verdict): string {
  return VERDICTS.find((v) => v.value === verdict)?.label ?? verdict;
}
