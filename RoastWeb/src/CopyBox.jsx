import { useEffect, useRef, useState } from "react";

export default function CopyBox({ label, value }) {
  const [status, setStatus] = useState("Copy");
  const timerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setStatus("Copied");
    } catch {
      setStatus("Copy failed");
    }
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setStatus("Copy"), 2000);
  }

  return (
    <section className="copy-box">
      <div className="copy-box-head">
        <h3>{label}</h3>
        <button
          type="button"
          className={`copy-btn ${status === "Copied" ? "is-copied" : ""}`}
          onClick={copy}
        >
          {status}
        </button>
      </div>
      <p className="copy-value">{value}</p>
    </section>
  );
}
