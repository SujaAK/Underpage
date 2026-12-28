import { Link, useLocation } from "react-router-dom";
import CheckList from "./CheckList";
import CopyBox from "./CopyBox";
import "./report.css";

const NAMES = { uiux: "UI and UX", seo: "SEO", clarity: "Clarity", performance: "Performance", mobile: "Mobile" };
const tone = (s) => (s >= 4 ? "#c6f64f" : s >= 2.5 ? "#ffc857" : "#ff6f91");
const verdict = (s) => (s >= 4 ? "Strong" : s >= 2.5 ? "Needs work" : "Needs urgent fixes");

export default function Result() {
  const { state } = useLocation();
  if (!state) return <div className="page"><p>No report yet.</p><Link to="/">Scan a page</Link></div>;
  const { parsedRoast: r, checks, website, previous } = state;
  const change = previous === null ? null : Number((r.overallScore - previous).toFixed(1));

  const report = [
    `# Underpage report: ${website}`,
    `Overall score: ${r.overallScore}/5`,
    r.siteOverview,
    "## Checks",
    ...checks.map((c) => `- ${c.pass ? "Pass" : "Fix"}: ${c.name} (${c.evidence})`),
    "## Scores",
    ...Object.entries(NAMES).map(([k, n]) =>
      `### ${n}: ${r.categories[k].score}/5\n${r.categories[k].feedback}\nFix: ${r.categories[k].improvement}`),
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
    a.download = `underpage-${new URL(website).hostname}.md`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(href), 1000);
  }

  return (
    <div className="page results">
      <nav>
        <Link to="/" className="logo">Underpage</Link>
        <div className="row">
          <button onClick={() => window.print()}>Save as PDF</button>
          <button className="ghost" onClick={download}>Download Markdown</button>
        </div>
      </nav>

      <header className="summary banner" style={{ "--tone": tone(r.overallScore) }}>
        <div className="dial" style={{ "--score": r.overallScore }}>
          <span>{r.overallScore}<small>out of 5</small></span>
        </div>
        <div>
          <h2>{verdict(r.overallScore)}</h2>
          <p className="url">{website}</p>
          <p className="lead">{r.siteOverview}</p>
          {change !== null && (
            <p className="badge">
              {change === 0 ? "No change since last scan" : `${change > 0 ? "Up" : "Down"} ${Math.abs(change)} since last scan`}
            </p>
          )}
        </div>
      </header>

      <div className="grid scores">
        {Object.entries(NAMES).map(([key, name]) => {
          const c = r.categories[key];
          return (
            <article key={key} style={{ "--tone": tone(c.score) }}>
              <div className="head"><h3>{name}</h3><b>{c.score}<small>/5</small></b></div>
              <div className="bar"><i style={{ width: `${c.score * 20}%`, background: tone(c.score) }} /></div>
              <p>{c.feedback}</p>
              <p className="fix"><strong>Fix:</strong> {c.improvement}</p>
            </article>
          );
        })}
      </div>

      <div className="screen"><CheckList checks={checks} /></div>
      <div className="print-only">
        <h2>Checks</h2>
        <ul>{checks.map((c) => <li key={c.name}>{c.pass ? "Pass" : "Fix"}: {c.name}. {c.evidence}</li>)}</ul>
      </div>

      <h2>Suggested text</h2>
      <div className="grid">
        <CopyBox label="Page title" value={r.fixes.title} />
        <CopyBox label="Meta description" value={r.fixes.description} />
      </div>

      <h2>Your action plan</h2>
      <ol className="plan">{r.suggestions.map((s, i) => <li key={i}>{s}</li>)}</ol>
      <p className="closing">{r.finalComment}</p>
    </div>
  );
}