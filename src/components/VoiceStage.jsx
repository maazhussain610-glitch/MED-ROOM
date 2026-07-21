import React from "react";

export default function VoiceStage({
  messages,
  liveText,
  thinking,
  speaking,
  micState,
  onMicTap,
  onDiagnoseNow,
  onTypedFallback,
  captionsRef,
}) {
  const micDisabled = thinking || speaking || micState === "unsupported" || micState === "denied";

  return (
    <>
      <div className="stage-center">
        <div className="orb-wrap">
          <div
            className={`orb ${speaking ? "speaking" : ""} ${micState === "listening" ? "listening" : ""}`}
          >
            <div className="orb-icon">
              {speaking
                ? "Patient\nspeaking"
                : micState === "listening"
                ? "Listening…"
                : thinking
                ? "Thinking…"
                : "Tap mic\nto ask"}
            </div>
          </div>
          <button
            className={`mic-btn ${micState === "listening" ? "listening" : ""}`}
            disabled={micDisabled}
            onClick={onMicTap}
            aria-label="Ask the patient"
          >
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
              <rect x="9" y="2" width="6" height="12" rx="3" fill="white" />
              <path d="M5 11a7 7 0 0014 0M12 18v4" stroke="white" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </button>
          <div className="mic-hint">
            {micState === "unsupported" && "Voice input isn't supported in this browser — use the box below"}
            {micState === "denied" && "Microphone access blocked — check your browser's site permissions"}
            {micState === "idle" && !thinking && !speaking && "Tap to ask a question"}
          </div>
        </div>
      </div>

      {(micState === "unsupported" || micState === "denied") && (
        <div className="fallback-row">
          <input
            placeholder="Type your question instead…"
            onKeyDown={(e) => {
              if (e.key === "Enter" && e.currentTarget.value.trim()) {
                onTypedFallback(e.currentTarget.value.trim());
                e.currentTarget.value = "";
              }
            }}
          />
        </div>
      )}

      <div className="captions-area" ref={captionsRef}>
        {messages.map((m, i) => (
          <div key={i} className={`caption-line ${m.role}`}>
            <span className="caption-speaker">{m.role === "patient" ? "Patient" : "You"}</span>
            {m.text}
          </div>
        ))}
        {liveText && <div className="caption-live">{liveText}</div>}
        {thinking && <div className="caption-live">patient is thinking…</div>}
      </div>

      <div className="stage-actions">
        <button className="btn btn-ghost" onClick={onDiagnoseNow}>
          Diagnose now
        </button>
      </div>
    </>
  );
}
