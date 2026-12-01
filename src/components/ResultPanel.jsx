import React from "react";

export default function ResultPanel({ result, onNextCase }) {
  if (!result) return null;
  return (
    <div className="result-wrap">
      <div className={`result-badge ${result.correct ? "correct" : "incorrect"}`}>
        {result.correct === true ? "Correct" : result.correct === false ? "Missed it" : "Graded"}
      </div>
      <div className="result-score">{result.score != null ? `${result.score}/10` : "—"}</div>

      <div className="result-section">
        <h4>True diagnosis</h4>
        <p>{result.trueDiagnosis}</p>
      </div>
      {result.whatTheyNailed && (
        <div className="result-section">
          <h4>What you nailed</h4>
          <p>{result.whatTheyNailed}</p>
        </div>
      )}
      {result.whatTheyMissed && (
        <div className="result-section">
          <h4>What you missed</h4>
          <p>{result.whatTheyMissed}</p>
        </div>
      )}
      <div className="result-section">
        <h4>Feedback</h4>
        <p>{result.feedback}</p>
      </div>

      <div className="result-actions">
        <button className="btn btn-primary" onClick={onNextCase}>
          Next case
        </button>
      </div>
    </div>
  );
}
