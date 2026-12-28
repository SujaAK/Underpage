import { useState } from "react";

export default function CopyBox({ label, value }) {
  const [status, setStatus] = useState("Copy");

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setStatus("Copied");
    } catch {
      setStatus("Copy failed");
    }
  }

  return (
    <section>
      <h3>{label}</h3>
      <p style={{ whiteSpace: "pre-line" }}>{value}</p>
      <button onClick={copy}>{status}</button>
    </section>
  );
}