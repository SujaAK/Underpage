import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./report.css";
import "./landing.css";

const API = import.meta.env.VITE_API_URL || "http://localhost:3000";
const HISTORY_KEY = "roastwebai_recent_scans_v1";

const SAMPLES = ["stripe.com", "linear.app", "vercel.com"];

const SCAN_STEPS = [
  "Fetching live HTML & headers…",
  "Running 8 structural SEO & UX checks…",
  "Scoring clarity, mobile & performance…",
  "Drafting copy-paste title & meta fixes…",
];

const DEMO = [
  {
    code: "<title>Home</title>",
    label: "Vague title",
    severity: "High",
    note: "Say what you offer and who it's for so searchers immediately understand your page.",
  },
  {
    code: '<meta name="description">',
    label: "Empty description",
    severity: "High",
    note: "Search engines have no summary from you to show—hurting click-through rates.",
  },
  {
    code: '<img src="team.jpg">',
    label: "No alt text",
    severity: "Medium",
    note: "Screen readers can't describe this image and image search skips it.",
  },
];

const CHECKS = [
  "Page title",
  "Meta description",
  "Single H1",
  "Image alt text",
  "Mobile viewport",
  "Canonical link",
  "Indexability",
  "Social preview",
];

const SCORES = [
  ["UI and UX", 72],
  ["SEO", 58],
  ["Clarity", 84],
  ["Performance", 46],
  ["Mobile", 66],
];

const FAQS = [
  [
    "Does it look at my real page?",
    "Yes—it inspects the HTML your server actually returns. Content injected purely by client-side JavaScript may not appear.",
  ],
  [
    "Does it measure load speed?",
    "No. Performance scores are structural estimates from your HTML, not synthetic Lighthouse load-time runs.",
  ],
  [
    "Can I export or re-check the report?",
    "Yes—save as PDF, download Markdown, copy the full report, or re-scan later to see your score delta automatically.",
  ],
];

function loadHistory() {
  try {
    const raw = JSON.parse(localStorage.getItem(HISTORY_KEY) || "[]");
    return Array.isArray(raw) ? raw.slice(0, 5) : [];
  } catch {
    return [];
  }
}

function scoreClass(score) {
  if (score >= 4) return "pill-good";
  if (score >= 2.5) return "pill-warn";
  return "pill-bad";
}

export default function Home() {
  const [site, setSite] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [stepIdx, setStepIdx] = useState(0);
  const [pick, setPick] = useState(0);
  const [history, setHistory] = useState(() => loadHistory());
  const navigate = useNavigate();
  const rootRef = useRef(null);

  // Cycle scan progress captions while loading
  useEffect(() => {
    if (!loading) {
      setStepIdx(0);
      return;
    }
    const id = setInterval(() => {
      setStepIdx((prev) => (prev < SCAN_STEPS.length - 1 ? prev + 1 : prev));
    }, 1800);
    return () => clearInterval(id);
  }, [loading]);

  // Smooth scroll-reveal for below-the-fold sections
  useEffect(() => {
    const root = rootRef.current;
    if (!root || !("IntersectionObserver" in window)) return;
    const targets = root.querySelectorAll(".reveal");
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14 }
    );
    targets.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  async function runScan(rawInput) {
    const cleaned = rawInput.trim();
    if (!cleaned) return;
    const url = /^https?:\/\//i.test(cleaned) ? cleaned : `https://${cleaned}`;
    setSite(cleaned);
    setLoading(true);
    setError("");

    try {
      const res = await fetch(`${API}/api/roast`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || "Too many requests or server error. Try later.");
      }

      let previous = null;
      const newScore = data.parsedRoast?.overallScore;
      try {
        previous = JSON.parse(localStorage.getItem(url));
        if (typeof newScore === "number") {
          localStorage.setItem(url, JSON.stringify(newScore));
          const hostname = new URL(url).hostname;
          const nextHistory = [
            { url, hostname, score: newScore, at: Date.now() },
            ...loadHistory().filter((item) => item.url !== url),
          ].slice(0, 5);
          localStorage.setItem(HISTORY_KEY, JSON.stringify(nextHistory));
          setHistory(nextHistory);
        }
      } catch {
        /* storage unavailable */
      }

      navigate("/result", { state: { ...data, website: url, previous } });
    } catch (err) {
      setError(
        err.message === "Failed to fetch"
          ? "Cannot reach the audit server. Make sure WebServer is running locally."
          : err.message
      );
    } finally {
      setLoading(false);
    }
  }

  function submit(e) {
    e.preventDefault();
    runScan(site);
  }

  function clearHistory() {
    try {
      localStorage.removeItem(HISTORY_KEY);
    } catch {
      /* ignore */
    }
    setHistory([]);
  }

  function toTop() {
    window.scrollTo({ top: 0, behavior: "smooth" });
    setTimeout(() => document.getElementById("site")?.focus({ preventScroll: true }), 250);
  }

  return (
    <div className="page" ref={rootRef}>
      <nav>
        <span className="logo">RoastWebAI</span>
        <div className="nav-links">
          <a href="#inside">What you get</a>
          <a href="#how">How it works</a>
          <a href="#faq">Questions</a>
        </div>
      </nav>

      <header className="hero">
        <div>
          <span className="eyebrow">Evidence-based website audits</span>
          <h1>X-ray your web page</h1>
          <p className="lead">
            See what's broken under the surface—with live HTML evidence, five
            scored pillars, and copy-paste fixes ready in seconds.
          </p>

          <form onSubmit={submit} className="scan-form">
            <label htmlFor="site" className="sr-only">
              Website address
            </label>
            <div className="input-shell">
              <input
                id="site"
                value={site}
                onChange={(e) => setSite(e.target.value)}
                placeholder="yourwebsite.com"
                autoComplete="url"
                required
              />
              <button type="submit" disabled={loading}>
                {loading ? "Scanning…" : "Scan page"}
              </button>
            </div>
          </form>

          <div className="quick-try">
            <span>Try:</span>
            {SAMPLES.map((domain) => (
              <button
                type="button"
                key={domain}
                className="chip-btn"
                disabled={loading}
                onClick={() => runScan(domain)}
              >
                {domain}
              </button>
            ))}
          </div>

          {loading && (
            <div className="scan-status" role="status" aria-live="polite">
              <div className="loader" />
              <p>{SCAN_STEPS[stepIdx]}</p>
            </div>
          )}

          {error && (
            <p className="error" role="alert">
              {error}
            </p>
          )}

          {history.length > 0 && (
            <div className="recent-wrap">
              <div className="recent-head">
                <span>Recent scans</span>
                <button type="button" className="link-btn" onClick={clearHistory}>
                  Clear
                </button>
              </div>
              <div className="recent-list">
                {history.map((item) => (
                  <button
                    type="button"
                    key={item.url}
                    className="recent-item"
                    disabled={loading}
                    onClick={() => runScan(item.url)}
                  >
                    <span>{item.hostname}</span>
                    <b className={`score-pill ${scoreClass(item.score)}`}>
                      {item.score}/5
                    </b>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="stage">
          <div className={loading ? "xray scanning" : "xray"}>
            <div className="dots">
              <i />
              <i />
              <i />
              <span>{loading ? "Scanning live HTML…" : "Sample X-ray scan"}</span>
            </div>
            {DEMO.map((d, i) => (
              <button
                type="button"
                key={d.label}
                className={pick === i ? "line on" : "line"}
                aria-pressed={pick === i}
                onClick={() => setPick(i)}
              >
                <code>{d.code}</code>
                <span className="line-meta">
                  <em className={`sev ${d.severity.toLowerCase()}`}>{d.severity}</em>
                  {d.label}
                </span>
              </button>
            ))}
            <p className="note" key={pick}>
              {DEMO[pick].note}
            </p>
          </div>
          <div className="float one">
            <b>3.6</b> sample score
          </div>
          <div className="float two">
            <b>3</b> fixes found
          </div>
        </div>
      </header>

      <div className="ribbon" aria-hidden="true">
        <div>
          {[...CHECKS, ...CHECKS].map((c, i) => (
            <span key={i}>{c}</span>
          ))}
        </div>
      </div>

      <section className="reveal">
        <h2 id="inside">What you get</h2>
        <div className="bento">
          <article className="wide">
            <h3>Five scores at a glance</h3>
            <div className="meter-list">
              {SCORES.map(([name, v]) => (
                <div className="meter" key={name}>
                  <span>{name}</span>
                  <div className="meter-track">
                    <i style={{ width: `${v}%` }} />
                  </div>
                  <b>{v}%</b>
                </div>
              ))}
            </div>
            <small>Illustration only</small>
          </article>

          <article>
            <h3>Proof for every check</h3>
            <pre>
              <code>{"<h1></h1>\n  ^ empty heading"}</code>
            </pre>
            <p className="card-copy">See the exact tag found in your HTML.</p>
          </article>

          <article>
            <h3>Words you can paste</h3>
            <div className="serp">
              <b>Fresh bread in Pune | Crumb</b>
              <span>Order sourdough online for same-day pickup.</span>
            </div>
            <p className="card-copy">Ready-to-paste title & meta description.</p>
          </article>

          <article className="wide">
            <h3>Eight fixed checks</h3>
            <ul className="chips">
              {CHECKS.map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ul>
          </article>
        </div>
      </section>

      <section className="reveal">
        <h2 id="how">How it works</h2>
        <ol className="steps">
          <li>
            <span className="step-num">01</span>
            <h3>We read your HTML</h3>
            <p>Eight deterministic checks record exactly what's present and what's missing.</p>
          </li>
          <li>
            <span className="step-num">02</span>
            <h3>AI reviews the evidence</h3>
            <p>You get five weighted category scores, plain-English feedback, and rewrites.</p>
          </li>
          <li>
            <span className="step-num">03</span>
            <h3>Fix, export & re-scan</h3>
            <p>Copy your report, ship fixes, and track score deltas right in your browser.</p>
          </li>
        </ol>
      </section>

      <section className="reveal">
        <h2 id="faq">Questions</h2>
        {FAQS.map(([q, a]) => (
          <details key={q}>
            <summary>{q}</summary>
            <p>{a}</p>
          </details>
        ))}
      </section>

      <div className="cta reveal">
        <h2>What's under your page?</h2>
        <p className="lead" style={{ margin: "0 auto 24px" }}>
          Drop a URL and get a prioritized fix list in under ten seconds.
        </p>
        <button type="button" onClick={toTop}>
          Scan a page
        </button>
      </div>

      <footer>
        <span className="logo">RoastWebAI</span>
        <span>Website audits grounded in real HTML evidence</span>
      </footer>
    </div>
  );
}
