import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./report.css";
import "./landing.css";

const API = import.meta.env.VITE_API_URL || "http://localhost:3000";

const DEMO = [
  { code: "<title>Home</title>", label: "Vague title", note: "Say what you offer and who it's for." },
  { code: '<meta name="description">', label: "Empty description", note: "Search engines have no summary from you to show." },
  { code: '<img src="team.jpg">', label: "No alt text", note: "Screen readers can't describe this image." },
];
const CHECKS = ["Page title", "Meta description", "Single H1", "Image alt text", "Mobile viewport", "Canonical link", "Indexability", "Social preview"];
const SCORES = [["UI and UX", 72], ["SEO", 58], ["Clarity", 84], ["Performance", 46], ["Mobile", 66]];
const FAQS = [
  ["Does it look at my real page?", "Yes, it reads the HTML your server sends. Content added later by JavaScript may not be seen."],
  ["Does it measure speed?", "No. Performance comments are estimates from the HTML, not load-time tests."],
  ["Can I export the report?", "Yes, as a PDF through your browser or as a Markdown file."],
];

export default function Home() {
  const [site, setSite] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [pick, setPick] = useState(0);
  const navigate = useNavigate();

  async function submit(e) {
    e.preventDefault();
    const url = /^https?:\/\//i.test(site.trim()) ? site.trim() : `https://${site.trim()}`;
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`${API}/api/roast`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Too many requests or server error. Try later.");
      let previous = null;
      try {
        previous = JSON.parse(localStorage.getItem(url));
        localStorage.setItem(url, JSON.stringify(data.parsedRoast.overallScore));
      } catch { /* storage unavailable */ }
      navigate("/result", { state: { ...data, website: url, previous } });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function toTop() {
    window.scrollTo(0, 0);
    document.getElementById("site").focus({ preventScroll: true });
  }

  return (
    <div className="page">
      <nav>
        <span className="logo">Underpage</span>
        <div className="row"><a href="#inside">What you get</a><a href="#how">How it works</a><a href="#faq">Questions</a></div>
      </nav>

      <header className="hero">
        <div>
          <h1>X-ray your web page</h1>
          <p className="lead">See what's broken under the surface, with the evidence and the words to fix it.</p>
          <form onSubmit={submit}>
            <label htmlFor="site">Website address</label>
            <div className="row">
              <input id="site" value={site} onChange={(e) => setSite(e.target.value)} placeholder="yourwebsite.com" required />
              <button disabled={loading}>{loading ? "Scanning…" : "Scan page"}</button>
            </div>
          </form>
          {loading && <div className="loader" role="status" aria-label="Scanning" />}
          {error && <p className="error" role="alert">{error}</p>}
        </div>

        <div className="stage">
          <div className={loading ? "xray scanning" : "xray"}>
            <div className="dots"><i /><i /><i /><span>Sample scan</span></div>
            {DEMO.map((d, i) => (
              <button type="button" key={d.label} className={pick === i ? "line on" : "line"}
                aria-pressed={pick === i} onClick={() => setPick(i)}>
                <code>{d.code}</code><span>{d.label}</span>
              </button>
            ))}
            <p className="note" key={pick}>{DEMO[pick].note}</p>
          </div>
          <div className="float one"><b>3.6</b> sample score</div>
          <div className="float two"><b>3</b> fixes found</div>
        </div>
      </header>

      <div className="ribbon" aria-hidden="true">
        <div>{[...CHECKS, ...CHECKS].map((c, i) => <span key={i}>{c}</span>)}</div>
      </div>

      <h2 id="inside">What you get</h2>
      <div className="bento">
        <article className="wide">
          <h3>Five scores at a glance</h3>
          {SCORES.map(([name, v]) => (
            <div className="meter" key={name}><span>{name}</span><i style={{ "--w": `${v}%` }} /></div>
          ))}
          <small>Illustration only</small>
        </article>
        <article>
          <h3>Proof for every check</h3>
          <pre><code>{"<h1></h1>\n  ^ empty heading"}</code></pre>
          <p>See what was found in your HTML.</p>
        </article>
        <article>
          <h3>Words you can paste</h3>
          <div className="serp"><b>Fresh bread in Pune | Crumb</b><span>Order sourdough online for same-day pickup.</span></div>
          <p>A suggested title and description.</p>
        </article>
        <article className="wide">
          <h3>Eight fixed checks</h3>
          <ul className="chips">{CHECKS.map((c) => <li key={c}>{c}</li>)}</ul>
        </article>
      </div>

      <h2 id="how">How it works</h2>
      <ol className="steps">
        <li><h3>We read your HTML</h3><p>Fixed checks record what's there and what's missing.</p></li>
        <li><h3>AI reviews the evidence</h3><p>You get five scores and suggested text.</p></li>
        <li><h3>You fix and export</h3><p>Copy the text, save the report and scan again.</p></li>
      </ol>

      <h2 id="faq">Questions</h2>
      {FAQS.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}

      <div className="cta">
        <h2>What's under your page?</h2>
        <button onClick={toTop}>Scan a page</button>
      </div>
      <footer><span className="logo">Underpage</span><span>Website audits from real page evidence</span></footer>
    </div>
  );
}