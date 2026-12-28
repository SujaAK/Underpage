import { useState } from "react";

export default function CheckList({ checks }) {
  const [onlyFixes, setOnlyFixes] = useState(true);
  const failed = checks.filter((c) => !c.pass);
  const shown = onlyFixes ? failed : checks;

  return (
    <>
      <h2>{failed.length} of {checks.length} checks need fixing</h2>
      <label>
        <input type="checkbox" style={{ width: "auto", marginRight: 8 }}
          checked={onlyFixes} onChange={(e) => setOnlyFixes(e.target.checked)} />
        Show only problems
      </label>
      <ul>
        {shown.map((c) => (
          <li key={c.name} className={c.pass ? "pass" : "fail"}>
            <strong>{c.name}:</strong> {c.evidence}
          </li>
        ))}
      </ul>
    </>
  );
}