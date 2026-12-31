"use client";

import { useEffect, useMemo, useState } from "react";
import TestForm from "@/components/TestForm";
import { DEMO_RECORDS } from "@/lib/seed";
import {
  ERROR_CATEGORIES,
  VERDICTS,
  verdictLabel,
  type TestRecord,
  type TestRecordInput,
  type Verdict,
} from "@/lib/types";
import {
  breakdownByAssistant,
  breakdownByCategory,
  computeStats,
  downloadCsv,
  formatDate,
  recentHighSeverity,
} from "@/lib/utils";

const STORAGE_KEY = "ai-answer-qa-tests-v1";

type VerdictFilter = Verdict | "all";

export default function DashboardPage() {
  const [records, setRecords] = useState<TestRecord[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [search, setSearch] = useState("");
  const [storeFilter, setStoreFilter] = useState("all");
  const [assistantFilter, setAssistantFilter] = useState("all");
  const [verdictFilter, setVerdictFilter] = useState<VerdictFilter>("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<TestRecord | null>(null);
  const [reportMode, setReportMode] = useState(false);

  // Load from localStorage on first mount; seed demo data if nothing saved.
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as TestRecord[];
        setRecords(Array.isArray(parsed) ? parsed : DEMO_RECORDS);
      } else {
        setRecords(DEMO_RECORDS);
      }
    } catch {
      setRecords(DEMO_RECORDS);
    }
    setLoaded(true);
  }, []);

  // Persist every change after the initial load.
  useEffect(() => {
    if (!loaded) return;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
  }, [records, loaded]);

  const stores = useMemo(
    () => [...new Set(records.map((r) => r.store))].sort(),
    [records],
  );
  const assistants = useMemo(
    () => [...new Set(records.map((r) => r.assistant))].sort(),
    [records],
  );
  const hasDemoData = records.some((r) => r.demo);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return records
      .filter((r) => storeFilter === "all" || r.store === storeFilter)
      .filter(
        (r) => assistantFilter === "all" || r.assistant === assistantFilter,
      )
      .filter((r) => verdictFilter === "all" || r.verdict === verdictFilter)
      .filter((r) => categoryFilter === "all" || r.category === categoryFilter)
      .filter(
        (r) =>
          !query ||
          [r.store, r.assistant, r.question, r.answer, r.notes, r.category]
            .join(" ")
            .toLowerCase()
            .includes(query),
      )
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [records, search, storeFilter, assistantFilter, verdictFilter, categoryFilter]);

  const stats = useMemo(() => computeStats(records), [records]);
  const assistantBreakdown = useMemo(
    () => breakdownByAssistant(records),
    [records],
  );
  const categoryBreakdown = useMemo(
    () => breakdownByCategory(records),
    [records],
  );
  const highSeverity = useMemo(() => recentHighSeverity(records), [records]);
  const maxCategoryCount = Math.max(1, ...categoryBreakdown.map((c) => c.count));

  function handleSave(input: TestRecordInput) {
    if (editing) {
      setRecords((prev) =>
        prev.map((r) =>
          r.id === editing.id ? { ...r, ...input, demo: false } : r,
        ),
      );
    } else {
      const id =
        typeof crypto !== "undefined" && "randomUUID" in crypto
          ? crypto.randomUUID()
          : `test-${Date.now()}`;
      setRecords((prev) => [{ id, ...input }, ...prev]);
    }
    setEditing(null);
    setFormOpen(false);
  }

  function handleDelete(record: TestRecord) {
    const confirmed = window.confirm(
      `Delete the ${record.assistant} test for ${record.store} from ${formatDate(record.date)}?`,
    );
    if (!confirmed) return;
    setRecords((prev) => prev.filter((r) => r.id !== record.id));
  }

  function clearDemoData() {
    const confirmed = window.confirm(
      "Remove all demo records? Your own test records will be kept.",
    );
    if (!confirmed) return;
    setRecords((prev) => prev.filter((r) => !r.demo));
  }

  function resetFilters() {
    setSearch("");
    setStoreFilter("all");
    setAssistantFilter("all");
    setVerdictFilter("all");
    setCategoryFilter("all");
  }

  const filtersActive =
    search.trim() !== "" ||
    storeFilter !== "all" ||
    assistantFilter !== "all" ||
    verdictFilter !== "all" ||
    categoryFilter !== "all";

  return (
    <div className="page">
      <header className="topbar no-print">
        <div>
          <h1>AI Answer QA Dashboard</h1>
          <p>
            What do AI assistants tell shoppers about online stores — and how
            often are they wrong?
          </p>
        </div>
        <div className="topbar-actions">
          <button
            type="button"
            className="btn btn-ghost"
            onClick={() => setReportMode((v) => !v)}
          >
            {reportMode ? "Back to dashboard" : "Report view"}
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              setEditing(null);
              setFormOpen(true);
              setReportMode(false);
            }}
          >
            + Add test
          </button>
        </div>
      </header>

      {hasDemoData && !reportMode && (
        <div className="demo-banner no-print" role="note">
          <span>
            Showing clearly-labelled <strong>demo records</strong> with fictional
            stores so you can explore the dashboard. Add your own tests, then
            clear the demo data.
          </span>
          <button type="button" className="btn btn-small" onClick={clearDemoData}>
            Clear demo data
          </button>
        </div>
      )}

      {reportMode ? (
        <ReportView
          records={filtered}
          stats={stats}
          onPrint={() => window.print()}
        />
      ) : (
        <>
          <section className="stat-grid no-print" aria-label="Summary statistics">
            <div className="stat-card">
              <span className="stat-label">Total tests</span>
              <strong className="stat-value">{stats.total}</strong>
              <span className="stat-sub">
                across {stats.storesTested}{" "}
                {stats.storesTested === 1 ? "store" : "stores"}
              </span>
            </div>
            <div className="stat-card">
              <span className="stat-label">Wrong / partly wrong</span>
              <strong className="stat-value">
                {stats.issueRate.toFixed(0)}%
              </strong>
              <span className="stat-sub">
                {stats.wrong} wrong · {stats.partlyCorrect} partly ·{" "}
                {stats.correct} correct
              </span>
            </div>
            <div className="stat-card">
              <span className="stat-label">Average severity</span>
              <strong className="stat-value">
                {stats.total === 0 ? "—" : stats.averageSeverity.toFixed(1)}
              </strong>
              <span className="stat-sub">on a 1–5 scale</span>
            </div>
            <div className="stat-card">
              <span className="stat-label">High-severity issues</span>
              <strong className="stat-value">{highSeverity.length}</strong>
              <span className="stat-sub">severity 4–5, most recent first</span>
            </div>
          </section>

          <section className="panel-grid no-print">
            <div className="panel">
              <h2>By AI assistant</h2>
              {assistantBreakdown.length === 0 ? (
                <p className="empty-note">
                  No tests yet. Add your first test to see assistant breakdowns.
                </p>
              ) : (
                <ul className="breakdown-list">
                  {assistantBreakdown.map((row) => (
                    <li key={row.assistant}>
                      <div className="breakdown-head">
                        <span>{row.assistant}</span>
                        <span>
                          {row.issues}/{row.total} issues ·{" "}
                          {row.issueRate.toFixed(0)}%
                        </span>
                      </div>
                      <div
                        className="bar"
                        role="img"
                        aria-label={`${row.assistant}: ${row.issueRate.toFixed(0)}% of answers had issues`}
                      >
                        <div
                          className="bar-fill bar-fill-issue"
                          style={{ width: `${row.issueRate}%` }}
                        />
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="panel">
              <h2>By error category</h2>
              {categoryBreakdown.length === 0 ? (
                <p className="empty-note">
                  No errors recorded yet — either the assistants are perfect, or
                  no tests have been added.
                </p>
              ) : (
                <ul className="breakdown-list">
                  {categoryBreakdown.map((row) => (
                    <li key={row.category}>
                      <div className="breakdown-head">
                        <span>{row.category}</span>
                        <span>
                          {row.count} {row.count === 1 ? "test" : "tests"}
                        </span>
                      </div>
                      <div className="bar">
                        <div
                          className="bar-fill"
                          style={{
                            width: `${(row.count / maxCategoryCount) * 100}%`,
                          }}
                        />
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="panel">
              <h2>Recent high-severity issues</h2>
              {highSeverity.length === 0 ? (
                <p className="empty-note">
                  Nothing at severity 4–5 right now. Good news for shoppers.
                </p>
              ) : (
                <ul className="issue-list">
                  {highSeverity.map((r) => (
                    <li key={r.id}>
                      <div className="issue-head">
                        <strong>{r.store}</strong>
                        <span className={`severity severity-${r.severity}`}>
                          S{r.severity}
                        </span>
                      </div>
                      <p>
                        {r.assistant} · {r.category} · {formatDate(r.date)}
                        {r.demo ? " · demo" : ""}
                      </p>
                      <p className="issue-question">“{r.question}”</p>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>

          {formOpen && (
            <section className="panel form-panel no-print">
              <h2>{editing ? "Edit test record" : "Add a test record"}</h2>
              <TestForm
                key={editing?.id ?? "new"}
                initial={editing}
                onSave={handleSave}
                onCancel={() => {
                  setFormOpen(false);
                  setEditing(null);
                }}
              />
            </section>
          )}

          <section className="panel no-print" aria-label="Test records">
            <div className="records-head">
              <h2>
                Test records{" "}
                <span className="records-count">
                  {filtered.length} of {records.length}
                </span>
              </h2>
              <div className="records-actions">
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={() => downloadCsv(filtered)}
                  disabled={filtered.length === 0}
                >
                  Export CSV
                </button>
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={() => setReportMode(true)}
                >
                  Print report
                </button>
              </div>
            </div>

            <div className="filters">
              <label className="field">
                <span>Search</span>
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Store, question, answer, notes…"
                />
              </label>
              <label className="field">
                <span>Store</span>
                <select
                  value={storeFilter}
                  onChange={(e) => setStoreFilter(e.target.value)}
                >
                  <option value="all">All stores</option>
                  {stores.map((store) => (
                    <option key={store} value={store}>
                      {store}
                    </option>
                  ))}
                </select>
              </label>
              <label className="field">
                <span>Assistant</span>
                <select
                  value={assistantFilter}
                  onChange={(e) => setAssistantFilter(e.target.value)}
                >
                  <option value="all">All assistants</option>
                  {assistants.map((assistant) => (
                    <option key={assistant} value={assistant}>
                      {assistant}
                    </option>
                  ))}
                </select>
              </label>
              <label className="field">
                <span>Verdict</span>
                <select
                  value={verdictFilter}
                  onChange={(e) =>
                    setVerdictFilter(e.target.value as VerdictFilter)
                  }
                >
                  <option value="all">All verdicts</option>
                  {VERDICTS.map((v) => (
                    <option key={v.value} value={v.value}>
                      {v.label}
                    </option>
                  ))}
                </select>
              </label>
              <label className="field">
                <span>Category</span>
                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                >
                  <option value="all">All categories</option>
                  {ERROR_CATEGORIES.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </label>
              {filtersActive && (
                <button
                  type="button"
                  className="btn btn-ghost filters-reset"
                  onClick={resetFilters}
                >
                  Reset filters
                </button>
              )}
            </div>

            {!loaded ? (
              <p className="empty-note">Loading your tests…</p>
            ) : records.length === 0 ? (
              <div className="empty-state">
                <h3>No tests recorded yet</h3>
                <p>
                  Ask an AI assistant a shopper question about a store, check
                  the answer against the store&apos;s own pages, and record the
                  result here.
                </p>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => {
                    setEditing(null);
                    setFormOpen(true);
                  }}
                >
                  Add your first test
                </button>
              </div>
            ) : filtered.length === 0 ? (
              <div className="empty-state">
                <h3>No tests match these filters</h3>
                <p>Try a different search, or reset the filters.</p>
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={resetFilters}
                >
                  Reset filters
                </button>
              </div>
            ) : (
              <ul className="record-list">
                {filtered.map((record) => (
                  <li key={record.id} className="record-card">
                    <div className="record-head">
                      <div>
                        <strong>
                          {record.storeUrl ? (
                            <a
                              href={record.storeUrl}
                              target="_blank"
                              rel="noreferrer"
                            >
                              {record.store}
                            </a>
                          ) : (
                            record.store
                          )}
                        </strong>
                        <span className="record-meta">
                          {record.assistant} · {formatDate(record.date)}
                          {record.demo ? " · demo record" : ""}
                        </span>
                      </div>
                      <div className="record-badges">
                        <span className={`verdict verdict-${record.verdict}`}>
                          {verdictLabel(record.verdict)}
                        </span>
                        {record.category !== "None" && (
                          <span className="category-badge">
                            {record.category}
                          </span>
                        )}
                        <span
                          className={`severity severity-${record.severity}`}
                          title="Severity 1–5"
                        >
                          S{record.severity}
                        </span>
                      </div>
                    </div>
                    <p className="record-question">Q: {record.question}</p>
                    <p className="record-answer">A: {record.answer}</p>
                    {record.notes && (
                      <p className="record-notes">{record.notes}</p>
                    )}
                    <div className="record-foot">
                      {record.evidenceUrl ? (
                        <a
                          href={record.evidenceUrl}
                          target="_blank"
                          rel="noreferrer"
                        >
                          Source / evidence
                        </a>
                      ) : (
                        <span className="record-meta">No evidence link</span>
                      )}
                      <div className="record-actions">
                        <button
                          type="button"
                          className="btn btn-small"
                          onClick={() => {
                            setEditing(record);
                            setFormOpen(true);
                          }}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="btn btn-small btn-danger"
                          onClick={() => handleDelete(record)}
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <footer className="footer no-print">
            Local-first MVP v0.1 — records are stored in your browser
            (localStorage). Supabase auth, Postgres and screenshot storage are
            on the roadmap; see the README.
          </footer>
        </>
      )}
    </div>
  );
}

function ReportView({
  records,
  stats,
  onPrint,
}: {
  records: TestRecord[];
  stats: ReturnType<typeof computeStats>;
  onPrint: () => void;
}) {
  return (
    <section className="report">
      <div className="report-actions no-print">
        <p>
          Print-friendly report of the currently filtered records. Use your
          browser&apos;s print dialog to save it as a PDF.
        </p>
        <button type="button" className="btn btn-primary" onClick={onPrint}>
          Print / save as PDF
        </button>
      </div>

      <div className="report-sheet">
        <h2>AI Answer QA Report</h2>
        <p className="report-meta">
          Generated {formatDate(new Date().toISOString().slice(0, 10))} ·{" "}
          {records.length} test{records.length === 1 ? "" : "s"} in this
          report · {stats.issueRate.toFixed(0)}% of all tests were wrong or
          partly wrong · average severity{" "}
          {stats.total === 0 ? "—" : stats.averageSeverity.toFixed(1)}/5
        </p>
        {records.some((r) => r.demo) && (
          <p className="report-demo-note">
            Note: this report includes clearly-labelled demo records with
            fictional stores.
          </p>
        )}

        {records.length === 0 ? (
          <p>No test records match the current filters.</p>
        ) : (
          <table className="report-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Store</th>
                <th>Assistant</th>
                <th>Question</th>
                <th>Verdict</th>
                <th>Category</th>
                <th>Severity</th>
              </tr>
            </thead>
            <tbody>
              {records.map((r) => (
                <tr key={r.id}>
                  <td>{formatDate(r.date)}</td>
                  <td>
                    {r.store}
                    {r.demo ? " (demo)" : ""}
                  </td>
                  <td>{r.assistant}</td>
                  <td>{r.question}</td>
                  <td>{verdictLabel(r.verdict)}</td>
                  <td>{r.category}</td>
                  <td>{r.severity}/5</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </section>
  );
}
