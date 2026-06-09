import React from "react";
import "./Loader.css";

/* A spinning 3D cricket-ball loader (pure CSS 3D). */
export default function Loader({ label = "Loading…" }) {
  return (
    <div className="loader" role="status" aria-live="polite">
      <div className="loader__ball">
        <span className="loader__seam" />
      </div>
      <p>{label}</p>
    </div>
  );
}
