import React from "react";

export default function PatientChart({ current, examOpen, labsOpen, setExamOpen, setLabsOpen }) {
  const examText = current.caseFile.split("Exam findings (reveal on request): ")[1]?.split("\n")[0];
  const labsText = current.caseFile.split(/Labs.*\(reveal on request\): /)[1]?.split("\n")[0];

  return (
    <div className="vp-chart">
      <div className="chart-eyebrow">Patient</div>
      <div className="chart-demo">{current.demographics}</div>

      <div className="chart-eyebrow">Vitals (monitored)</div>
      <div className="vitals-grid">
        <div className="vital"><div className="label">HR</div><div className="value">{current.vitals.HR}</div></div>
        <div className="vital"><div className="label">BP</div><div className="value">{current.vitals.BP}</div></div>
        <div className="vital"><div className="label">RR</div><div className="value">{current.vitals.RR}</div></div>
        <div className="vital"><div className="label">SpO2</div><div className="value">{current.vitals.SpO2}</div></div>
      </div>

      <div className="chart-eyebrow">Order / reveal</div>
      <div className="reveal-card" onClick={() => setExamOpen((o) => !o)}>
        <div className="rc-title">
          Physical exam <span className="rc-tag">{examOpen ? "hide" : "perform"}</span>
        </div>
        {examOpen && <div className="rc-body">{examText}</div>}
      </div>
      <div className="reveal-card" onClick={() => setLabsOpen((o) => !o)}>
        <div className="rc-title">
          Labs / imaging <span className="rc-tag">{labsOpen ? "hide" : "order"}</span>
        </div>
        {labsOpen && <div className="rc-body">{labsText}</div>}
      </div>
    </div>
  );
}
