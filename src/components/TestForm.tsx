"use client";

import { useState } from "react";
import {
  ASSISTANT_SUGGESTIONS,
  ERROR_CATEGORIES,
  VERDICTS,
  type ErrorCategory,
  type TestRecord,
  type TestRecordInput,
  type Verdict,
} from "@/lib/types";

interface TestFormProps {
  initial?: TestRecord | null;
  onSave: (input: TestRecordInput) => void;
  onCancel: () => void;
}

type FormState = {
  store: string;
  storeUrl: string;
  assistant: string;
  question: string;
  answer: string;
  verdict: Verdict;
  category: ErrorCategory;
  severity: number;
  notes: string;
  evidenceUrl: string;
  date: string;
};

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

function isValidUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

export default function TestForm({ initial, onSave, onCancel }: TestFormProps) {
  const [form, setForm] = useState<FormState>({
    store: initial?.store ?? "",
    storeUrl: initial?.storeUrl ?? "",
    assistant: initial?.assistant ?? "",
    question: initial?.question ?? "",
    answer: initial?.answer ?? "",
    verdict: initial?.verdict ?? "wrong",
    category: initial?.category ?? "Wrong price",
    severity: initial?.severity ?? 3,
    notes: initial?.notes ?? "",
    evidenceUrl: initial?.evidenceUrl ?? "",
    date: initial?.date ?? todayIso(),
  });
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>(
    {},
  );

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((prev) => {
      const next = { ...prev, [key]: value };
      if (key === "verdict") {
        if (value === "correct") next.category = "None";
        else if (next.category === "None") next.category = "Other";
      }
      return next;
    });
    setErrors((prev) => ({ ...prev, [key]: undefined }));
  }

  function validate(): boolean {
    const next: Partial<Record<keyof FormState, string>> = {};
    if (!form.store.trim()) next.store = "Store name is required.";
    if (form.storeUrl.trim() && !isValidUrl(form.storeUrl.trim()))
      next.storeUrl = "Enter a valid http(s) URL, or leave it blank.";
    if (!form.assistant.trim()) next.assistant = "AI assistant is required.";
    if (!form.question.trim()) next.question = "Shopper question is required.";
    if (!form.answer.trim()) next.answer = "Assistant answer is required.";
    if (form.verdict !== "correct" && form.category === "None")
      next.category = "Pick an error category for a partly correct / wrong answer.";
    if (form.severity < 1 || form.severity > 5)
      next.severity = "Severity must be between 1 and 5.";
    if (form.evidenceUrl.trim() && !isValidUrl(form.evidenceUrl.trim()))
      next.evidenceUrl = "Enter a valid http(s) URL, or leave it blank.";
    if (!form.date) next.date = "Test date is required.";
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!validate()) return;
    onSave({
      store: form.store.trim(),
      storeUrl: form.storeUrl.trim(),
      assistant: form.assistant.trim(),
      question: form.question.trim(),
      answer: form.answer.trim(),
      verdict: form.verdict,
      category: form.verdict === "correct" ? "None" : form.category,
      severity: form.severity,
      notes: form.notes.trim(),
      evidenceUrl: form.evidenceUrl.trim(),
      date: form.date,
    });
  }

  return (
    <form className="test-form" onSubmit={handleSubmit} noValidate>
      <div className="form-grid">
        <label className="field">
          <span>Store *</span>
          <input
            value={form.store}
            onChange={(e) => update("store", e.target.value)}
            placeholder="e.g. Moon Climbing"
          />
          {errors.store && <small className="field-error">{errors.store}</small>}
        </label>

        <label className="field">
          <span>Store URL</span>
          <input
            value={form.storeUrl}
            onChange={(e) => update("storeUrl", e.target.value)}
            placeholder="https://store.example.com"
            inputMode="url"
          />
          {errors.storeUrl && (
            <small className="field-error">{errors.storeUrl}</small>
          )}
        </label>

        <label className="field">
          <span>AI assistant *</span>
          <input
            value={form.assistant}
            onChange={(e) => update("assistant", e.target.value)}
            placeholder="e.g. ChatGPT"
            list="assistant-suggestions"
          />
          <datalist id="assistant-suggestions">
            {ASSISTANT_SUGGESTIONS.map((name) => (
              <option key={name} value={name} />
            ))}
          </datalist>
          {errors.assistant && (
            <small className="field-error">{errors.assistant}</small>
          )}
        </label>

        <label className="field">
          <span>Test date *</span>
          <input
            type="date"
            value={form.date}
            onChange={(e) => update("date", e.target.value)}
          />
          {errors.date && <small className="field-error">{errors.date}</small>}
        </label>

        <label className="field field-wide">
          <span>Shopper question *</span>
          <textarea
            value={form.question}
            onChange={(e) => update("question", e.target.value)}
            rows={2}
            placeholder="What did you ask the assistant, as a shopper would?"
          />
          {errors.question && (
            <small className="field-error">{errors.question}</small>
          )}
        </label>

        <label className="field field-wide">
          <span>Assistant answer *</span>
          <textarea
            value={form.answer}
            onChange={(e) => update("answer", e.target.value)}
            rows={3}
            placeholder="Paste or summarise what the assistant said."
          />
          {errors.answer && (
            <small className="field-error">{errors.answer}</small>
          )}
        </label>

        <label className="field">
          <span>Verdict *</span>
          <select
            value={form.verdict}
            onChange={(e) => update("verdict", e.target.value as Verdict)}
          >
            {VERDICTS.map((v) => (
              <option key={v.value} value={v.value}>
                {v.label}
              </option>
            ))}
          </select>
        </label>

        <label className="field">
          <span>Error category</span>
          <select
            value={form.category}
            onChange={(e) =>
              update("category", e.target.value as ErrorCategory)
            }
            disabled={form.verdict === "correct"}
          >
            {ERROR_CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
          {errors.category && (
            <small className="field-error">{errors.category}</small>
          )}
        </label>

        <label className="field">
          <span>Severity (1 = minor, 5 = could lose a sale)</span>
          <select
            value={form.severity}
            onChange={(e) => update("severity", Number(e.target.value))}
          >
            {[1, 2, 3, 4, 5].map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
          {errors.severity && (
            <small className="field-error">{errors.severity}</small>
          )}
        </label>

        <label className="field">
          <span>Source / evidence link</span>
          <input
            value={form.evidenceUrl}
            onChange={(e) => update("evidenceUrl", e.target.value)}
            placeholder="https://store.example.com/shipping"
            inputMode="url"
          />
          {errors.evidenceUrl && (
            <small className="field-error">{errors.evidenceUrl}</small>
          )}
        </label>

        <label className="field field-wide">
          <span>Notes</span>
          <textarea
            value={form.notes}
            onChange={(e) => update("notes", e.target.value)}
            rows={2}
            placeholder="What does the store actually say? Why does this error matter?"
          />
        </label>
      </div>

      <div className="form-actions">
        <button type="button" className="btn btn-ghost" onClick={onCancel}>
          Cancel
        </button>
        <button type="submit" className="btn btn-primary">
          {initial ? "Save changes" : "Add test record"}
        </button>
      </div>
    </form>
  );
}
