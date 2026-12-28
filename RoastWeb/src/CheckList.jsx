import { useState } from "react";

export default function CheckList({ checks }) {
  const [onlyFixes, setOnlyFixes] = useState(true);
  const failed = checks.filter((c) => !c.pass);
  const shown = onlyFixes ? failed : checks;

  return (
    <div className="checks-wrap">
      <div className="checks-head">
        <h2>
          {failed.length} of {checks.length} checks need fixing
        </h2>
        <label className="checks-toggle">
          <input
            type="checkbox"
            checked={onlyFixes}
            onChange={(e) => setOnlyFixes(e.target.checked)}
          />
          <span>Show only problems</span>
        </label>
      </div>

      {shown.length === 0 ? (
        <p className="checks-empty">All checks passed on this page.</p>
      ) : (
        <ul className="checks">
          {shown.map((c) => (
            <li key={c.name} className={c.pass ? "ok" : "bad"}>
              <span className="check-dot" aria-hidden="true">
                {c.pass ? "✓" : "!"}
              </span>
              <div>
                <strong>{c.name}</strong>
                <p>{c.evidence}</p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
