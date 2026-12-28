import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import CheckList from "./CheckList";
import CopyBox from "./CopyBox";
import "./report.css";

const NAMES = {
  uiux: "UI and UX",
  seo: "SEO",
  clarity: "Clarity",
  performance: "Performance",
  mobile: "Mobile",
};

const tone = (s) => (s >= 4 ? "var(--good)" : s >= 2.5 ? "var(--warn)" : "var(--bad)");
const verdict = (s) => (s >= 4 ? "Strong" : s >= 2.5 ? "Needs work" : "Needs urgent fixes");

function lenBadge(len, min, max) {
  if (len >= min && len <= max) return "len-good";
  if (len > 0) return "len-warn";
  return "len-bad";
}

export default function Result() {
  const { state } = useLocation();
  const [copyState, setCopyState] = useState("Copy Markdown");
  const timerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  if (!state) {
    return (
      <div className="page empty-report">
        <nav>
          <Link to="/" className="logo">
            RoastWebAI
          </Link>
        </nav>
        <div className="cta">
          <h2>No report yet</h2>
          <p className="lead" style={{ margin: "0 auto 24px" }}>
            Scan any URL on the home page to generate a full audit.
          </p>
          <Link to="/" className="btn-link">
            Scan a page
          </Link>
        </div>
      </div>
    );
  }

  const { parsedRoast: r, checks, website, previous } = state;
  const change = previous === null || previous === undefined ? null : Number((r.overallScore - previous).toFixed(1));
  const passedCount = checks.filter((c) => c.pass).length;
  const hostname = (() => {
    try {
      return new URL(website).hostname;
    } catch {
      return website;
    }
  })();

  const titleLen = (r.fixes?.title || "").trim().length;
  const descLen = (r.fixes?.description || "").trim().length;

  const report = [
    `# RoastWebAI report: ${website}`,
    `Overall score: ${r.overallScore}/5 (${passedCount}/${checks.length} checks passed)`,
    r.siteOverview,
    "## Checks",
    ...checks.map((c) => `- ${c.pass ? "Pass" : "Fix"}: ${c.name} (${c.evidence})`),
    "## Scores",
    ...Object.entries(NAMES).map(
      ([k, n]) =>
        `### ${n}: ${r.categories[k].score}/5\n${r.categories[k].feedback}\nFix: ${r.categories[k].improvement}`
    ),
    "## Suggested text",
    `Title: ${r.fixes.title}`,
    `Description: ${r.fixes.description}`,
    "## Next steps",
    ...r.suggestions.map((s) => `- ${s}`),
  ].join("\n\n");

  function download() {
    const href = URL.createObjectURL(new Blob([report], { type: "text/markdown" }));
    const a = document.createElement("a");
    a.href = href;
    a.download = `roastwebai-${hostname}.md`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(href), 1000);
  }

  async function copyReport() {
    try {
      await navigator.clipboard.writeText(report);
      setCopyState("Copied!");
    } catch {
      setCopyState("Failed");
    }
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setCopyState("Copy Markdown"), 2000);
  }

  return (
    <div className="page results">
      <nav>
        <Link to="/" className="logo">
          RoastWebAI
        </Link>
        <div className="nav-actions">
          <Link to="/" className="nav-ghost">
            Scan another
          </Link>
          <button type="button" className="ghost" onClick={copyReport}>
            {copyState}
          </button>
          <button type="button" className="ghost" onClick={download}>
            Download .md
          </button>
          <button type="button" onClick={() => window.print()}>
            Save as PDF
          </button>
        </div>
      </nav>

      <header className="summary banner" style={{ "--tone": tone(r.overallScore) }}>
        <div className="dial" style={{ "--score": r.overallScore }}>
          <span>
            {r.overallScore}
            <small>out of 5</small>
          </span>
        </div>
        <div className="summary-body">
          <div className="summary-badges">
            <span className="badge badge-status" style={{ color: tone(r.overallScore), borderColor: tone(r.overallScore) }}>
              {verdict(r.overallScore)}
            </span>
            <span className="badge">
              {passedCount}/{checks.length} checks passed
            </span>
            {change !== null && (
              <span className="badge">
                {change === 0
                  ? "No change since last scan"
                  : `${change > 0 ? "↑ Up" : "↓ Down"} ${Math.abs(change)} since last scan`}
              </span>
            )}
          </div>
          <h2>{hostname}</h2>
          <p className="url">{website}</p>
          <p className="lead" style={{ marginBottom: 0 }}>
            {r.siteOverview}
          </p>
        </div>
      </header>

      <div className="grid scores">
        {Object.entries(NAMES).map(([key, name]) => {
          const c = r.categories[key];
          return (
            <article key={key} style={{ "--tone": tone(c.score) }}>
              <div className="head">
                <h3>{name}</h3>
                <b>
                  {c.score}
                  <small>/5</small>
                </b>
              </div>
              <div className="bar">
                <i style={{ width: `${c.score * 20}%`, background: tone(c.score) }} />
              </div>
              <p className="card-copy">{c.feedback}</p>
              <p className="fix">
                <strong>Fix:</strong> {c.improvement}
              </p>
            </article>
          );
        })}
      </div>

      <div className="screen">
        <CheckList checks={checks} />
      </div>
      <div className="print-only">
        <h2>Checks</h2>
        <ul>
          {checks.map((c) => (
            <li key={c.name}>
              {c.pass ? "Pass" : "Fix"}: {c.name}. {c.evidence}
            </li>
          ))}
        </ul>
      </div>

      <h2>Live search preview & suggested text</h2>
      <div className="serp-preview-card">
        <span className="serp-site">{website}</span>
        <h3>{r.fixes.title}</h3>
        <p>{r.fixes.description}</p>
        <div className="serp-metrics">
          <span className={`len-chip ${lenBadge(titleLen, 35, 65)}`}>
            Title: {titleLen}/60 chars
          </span>
          <span className={`len-chip ${lenBadge(descLen, 110, 160)}`}>
            Description: {descLen}/160 chars
          </span>
        </div>
      </div>

      <div className="grid copy-grid">
        <CopyBox label="Page title" value={r.fixes.title} />
        <CopyBox label="Meta description" value={r.fixes.description} />
      </div>

      <h2>Your action plan</h2>
      <ol className="plan">
        {r.suggestions.map((s, i) => (
          <li key={i}>{s}</li>
        ))}
      </ol>
      <p className="closing">{r.finalComment}</p>
    </div>
  );
}
