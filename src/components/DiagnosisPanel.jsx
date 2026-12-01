import React, { useState } from "react";

export default function DiagnosisPanel({ dx, setDx, liveText, micState, onMicTap, onSubmit }) {
  const [typing, setTyping] = useState(false);
  const showTextarea = micState === "unsupported" || micState === "denied" || typing;

  return (
    <div className="dx-panel" style={{ flex: 1 }}>
      <div className="dx-eyebrow">Time's up — what's your diagnosis?</div>

      <div className="dx-mic-row">
        <button
          className={`mic-btn ${micState === "listening" ? "listening" : ""}`}
          style={{ width: 52, height: 52 }}
          onClick={onMicTap}
          disabled={micState === "unsupported" || micState === "denied"}
          aria-label="Dictate diagnosis"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
            <rect x="9" y="2" width="6" height="12" rx="3" fill="white" />
            <path d="M5 11a7 7 0 0014 0M12 18v4" stroke="white" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </button>
        <span className="mic-hint">
          {micState === "listening" ? "Listening — tap to stop" : "Tap to speak your diagnosis"}
        </span>
      </div>

      <div className={`dx-live ${!dx && !liveText ? "empty" : ""}`}>
        {dx || liveText || "Your spoken diagnosis will appear here…"}
      </div>

      {showTextarea && (
        <textarea value={dx} onChange={(e) => setDx(e.target.value)} placeholder="…or type it here" />
      )}

      <div className="dx-actions">
        {!(micState === "unsupported" || micState === "denied") && !typing && (
          <button className="btn btn-ghost" onClick={() => setTyping(true)}>
            Type instead
          </button>
        )}
        <button className="btn btn-secondary" onClick={onSubmit} disabled={!dx.trim()}>
          Submit diagnosis
        </button>
      </div>
    </div>
  );
}
