import React, { useState, useEffect, useRef, useCallback } from "react";
import { SpeedInsights } from "@vercel/speed-insights/react";
import { CASES, pickCase } from "./data/cases.js";
import { askPatient, gradeDiagnosis } from "./lib/api.js";
import { speak, initVoices, startRecognition, speechRecognitionSupported } from "./lib/speech.js";
import PatientChart from "./components/PatientChart.jsx";
import VoiceStage from "./components/VoiceStage.jsx";
import DiagnosisPanel from "./components/DiagnosisPanel.jsx";
import ResultPanel from "./components/ResultPanel.jsx";

const ROUND_SECONDS = 60;

export default function App() {
  const [current, setCurrent] = useState(() => pickCase());
  const [messages, setMessages] = useState([]);
  const [thinking, setThinking] = useState(false);
  const [timeLeft, setTimeLeft] = useState(ROUND_SECONDS);
  const [running, setRunning] = useState(true);
  const [examOpen, setExamOpen] = useState(false);
  const [labsOpen, setLabsOpen] = useState(false);
  const [phase, setPhase] = useState("interview"); // interview | grading-wait | grading | result
  const [dx, setDx] = useState("");
  const [result, setResult] = useState(null);

  const [micState, setMicState] = useState(speechRecognitionSupported ? "idle" : "unsupported");
  const [liveText, setLiveText] = useState("");
  const [speaking, setSpeaking] = useState(false);

  const captionsRef = useRef(null);
  const timerRef = useRef(null);
  const recognitionRef = useRef(null);
  const modeRef = useRef("question"); // 'question' | 'dx'

  useEffect(() => {
    setMessages([{ role: "patient", text: current.openingLine }]);
    initVoices();
    const t = setTimeout(() => speakPatient(current.openingLine), 400);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!running || phase !== "interview") return;
    if (timeLeft <= 0) {
      setRunning(false);
      setPhase("grading-wait");
      return;
    }
    timerRef.current = setTimeout(() => setTimeLeft((t) => t - 1), 1000);
    return () => clearTimeout(timerRef.current);
  }, [timeLeft, running, phase]);

  useEffect(() => {
    if (captionsRef.current) captionsRef.current.scrollTop = captionsRef.current.scrollHeight;
  }, [messages, liveText]);

  function speakPatient(text) {
    speak(text, {
      gender: current.gender,
      onStart: () => setSpeaking(true),
      onEnd: () => setSpeaking(false),
      onError: () => setSpeaking(false),
    });
  }

  const beginListening = useCallback(
    (mode) => {
      if (!speechRecognitionSupported || micState === "unsupported" || micState === "denied") return;
      if (thinking || speaking) return;
      modeRef.current = mode;
      const recog = startRecognition({
        onInterim: (text) => setLiveText(text),
        onFinal: (text) => {
          setLiveText("");
          if (!text) return;
          if (modeRef.current === "question") sendQuestion(text);
          else setDx((d) => (d ? d + " " + text : text));
        },
        onError: (e) => {
          if (e && (e.error === "not-allowed" || e.error === "service-not-allowed")) {
            setMicState("denied");
          }
        },
        onEnd: () => setMicState((s) => (s === "denied" ? s : "idle")),
      });
      if (recog) {
        recognitionRef.current = recog;
        setMicState("listening");
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [thinking, speaking, micState]
  );

  function stopListening() {
    if (recognitionRef.current) recognitionRef.current.stop();
  }

  async function sendQuestion(q) {
    if (!q || phase !== "interview") return;
    const nextMessages = [...messages, { role: "student", text: q }];
    setMessages(nextMessages);
    setThinking(true);
    const transcriptText =
      nextMessages.map((m) => `${m.role === "student" ? "Doctor" : "Patient"}: ${m.text}`).join("\n") +
      "\nPatient:";
    try {
      const reply = (await askPatient(current.caseFile, transcriptText)) || "...";
      setMessages((m) => [...m, { role: "patient", text: reply }]);
      speakPatient(reply);
    } catch (e) {
      console.error("askPatient failed:", e);
      setMessages((m) => [
        ...m,
        { role: "patient", text: `⚠️ Couldn't reach the patient AI — ${e.message}` },
      ]);
    } finally {
      setThinking(false);
    }
  }

  const resetCase = useCallback((excludeId) => {
    const c = pickCase(excludeId);
    setCurrent(c);
    setMessages([{ role: "patient", text: c.openingLine }]);
    setThinking(false);
    setTimeLeft(ROUND_SECONDS);
    setRunning(true);
    setExamOpen(false);
    setLabsOpen(false);
    setPhase("interview");
    setDx("");
    setResult(null);
    setTimeout(() => speak(c.openingLine, { gender: c.gender, onStart: () => setSpeaking(true), onEnd: () => setSpeaking(false) }), 400);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function submitDiagnosis() {
    if (!dx.trim()) return;
    setPhase("grading");
    setRunning(false);
    const transcript = messages.map((m) => `${m.role === "student" ? "Student" : "Patient"}: ${m.text}`).join("\n");
    try {
      const parsed = await gradeDiagnosis(current.caseFile, transcript, dx.trim());
      setResult(parsed);
    } catch (e) {
      setResult({
        correct: null,
        trueDiagnosis: current.title,
        score: null,
        whatTheyNailed: "",
        whatTheyMissed: "",
        feedback: "Couldn't reach the grader — try submitting again.",
      });
    } finally {
      setPhase("result");
    }
  }

  const urgency = timeLeft <= 15 ? "critical" : timeLeft <= 30 ? "warn" : "ok";

  return (
    <div className="vp-root">
      <SpeedInsights />
      <div className="vp-header">
        <div className="brand">
          <span className="dot" /> DIAGNOSTIC ROOM — {current.demographics}
        </div>
        {phase === "interview" && (
          <div className={`vp-timer ${urgency !== "ok" ? urgency : ""}`}>
            {String(Math.floor(timeLeft / 60)).padStart(2, "0")}:{String(timeLeft % 60).padStart(2, "0")}
          </div>
        )}
      </div>

      <div className="vp-body">
        <PatientChart
          current={current}
          examOpen={examOpen}
          labsOpen={labsOpen}
          setExamOpen={setExamOpen}
          setLabsOpen={setLabsOpen}
        />

        <div className="vp-stage">
          {phase === "interview" && (
            <VoiceStage
              messages={messages}
              liveText={liveText}
              thinking={thinking}
              speaking={speaking}
              micState={micState}
              onMicTap={() => (micState === "listening" ? stopListening() : beginListening("question"))}
              onDiagnoseNow={() => {
                setRunning(false);
                setPhase("grading-wait");
              }}
              onTypedFallback={(text) => sendQuestion(text)}
              captionsRef={captionsRef}
            />
          )}

          {phase === "grading-wait" && (
            <DiagnosisPanel
              dx={dx}
              setDx={setDx}
              liveText={liveText}
              micState={micState}
              onMicTap={() => (micState === "listening" ? stopListening() : beginListening("dx"))}
              onSubmit={submitDiagnosis}
            />
          )}

          {phase === "grading" && <div className="spinner-line">grading your diagnosis…</div>}

          {phase === "result" && <ResultPanel result={result} onNextCase={() => resetCase(current.id)} />}
        </div>
      </div>
    </div>
  );
}
