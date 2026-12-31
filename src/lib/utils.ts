import type { TestRecord } from "./types";
import { verdictLabel } from "./types";

export interface DashboardStats {
  total: number;
  correct: number;
  partlyCorrect: number;
  wrong: number;
  /** Share of tests that were partly correct or wrong, 0–100. */
  issueRate: number;
  averageSeverity: number;
  storesTested: number;
}

export function computeStats(records: TestRecord[]): DashboardStats {
  const total = records.length;
  const correct = records.filter((r) => r.verdict === "correct").length;
  const partlyCorrect = records.filter(
    (r) => r.verdict === "partly-correct",
  ).length;
  const wrong = records.filter((r) => r.verdict === "wrong").length;
  const issueRate = total === 0 ? 0 : ((partlyCorrect + wrong) / total) * 100;
  const averageSeverity =
    total === 0
      ? 0
      : records.reduce((sum, r) => sum + r.severity, 0) / total;
  const storesTested = new Set(records.map((r) => r.store.trim().toLowerCase()))
    .size;
  return {
    total,
    correct,
    partlyCorrect,
    wrong,
    issueRate,
    averageSeverity,
    storesTested,
  };
}

export interface AssistantBreakdown {
  assistant: string;
  total: number;
  issues: number;
  issueRate: number;
}

export function breakdownByAssistant(
  records: TestRecord[],
): AssistantBreakdown[] {
  const map = new Map<string, { total: number; issues: number }>();
  for (const r of records) {
    const entry = map.get(r.assistant) ?? { total: 0, issues: 0 };
    entry.total += 1;
    if (r.verdict !== "correct") entry.issues += 1;
    map.set(r.assistant, entry);
  }
  return [...map.entries()]
    .map(([assistant, { total, issues }]) => ({
      assistant,
      total,
      issues,
      issueRate: total === 0 ? 0 : (issues / total) * 100,
    }))
    .sort((a, b) => b.total - a.total || a.assistant.localeCompare(b.assistant));
}

export interface CategoryBreakdown {
  category: string;
  count: number;
}

export function breakdownByCategory(
  records: TestRecord[],
): CategoryBreakdown[] {
  const map = new Map<string, number>();
  for (const r of records) {
    if (r.category === "None") continue;
    map.set(r.category, (map.get(r.category) ?? 0) + 1);
  }
  return [...map.entries()]
    .map(([category, count]) => ({ category, count }))
    .sort((a, b) => b.count - a.count || a.category.localeCompare(b.category));
}

export function recentHighSeverity(
  records: TestRecord[],
  limit = 5,
): TestRecord[] {
  return records
    .filter((r) => r.severity >= 4 && r.verdict !== "correct")
    .sort((a, b) => b.date.localeCompare(a.date) || b.severity - a.severity)
    .slice(0, limit);
}

function csvCell(value: string | number): string {
  const text = String(value);
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

export function recordsToCsv(records: TestRecord[]): string {
  const header = [
    "Date",
    "Store",
    "Store URL",
    "AI assistant",
    "Shopper question",
    "Assistant answer",
    "Verdict",
    "Error category",
    "Severity (1-5)",
    "Notes",
    "Evidence link",
    "Demo record",
  ];
  const rows = records.map((r) =>
    [
      r.date,
      r.store,
      r.storeUrl,
      r.assistant,
      r.question,
      r.answer,
      verdictLabel(r.verdict),
      r.category,
      r.severity,
      r.notes,
      r.evidenceUrl,
      r.demo ? "yes" : "no",
    ]
      .map(csvCell)
      .join(","),
  );
  return [header.join(","), ...rows].join("\n");
}

export function downloadCsv(records: TestRecord[]): void {
  const blob = new Blob([recordsToCsv(records)], {
    type: "text/csv;charset=utf-8",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `ai-answer-qa-tests-${new Date().toISOString().slice(0, 10)}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

export function formatDate(isoDate: string): string {
  const date = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(date.getTime())) return isoDate;
  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}
