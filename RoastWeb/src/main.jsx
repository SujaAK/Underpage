import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";
import "./theme.css";
import "./polish.css";

let rafId = 0;
window.addEventListener(
  "pointermove",
  (e) => {
    if (rafId) return;
    rafId = requestAnimationFrame(() => {
      document.documentElement.style.setProperty("--mx", `${e.clientX}px`);
      document.documentElement.style.setProperty("--my", `${e.clientY}px`);
      rafId = 0;
    });
  },
  { passive: true }
);

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>
);
