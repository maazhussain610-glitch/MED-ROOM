// Thin wrappers around the browser's native Web Speech API.
// Unlike inside a Claude artifact, a normally-hosted page over HTTPS gets a
// real microphone permission prompt from the browser the first time
// startRecognition() runs.

export const SpeechRecognitionAPI =
  typeof window !== "undefined" &&
  (window.SpeechRecognition || window.webkitSpeechRecognition);

export const speechRecognitionSupported = !!SpeechRecognitionAPI;

export const synth = typeof window !== "undefined" ? window.speechSynthesis : null;

let cachedVoices = [];

export function initVoices(onChange) {
  if (!synth) return;
  const load = () => {
    cachedVoices = synth.getVoices();
    if (onChange) onChange(cachedVoices);
  };
  load();
  synth.onvoiceschanged = load;
}

function pickVoice(gender) {
  if (!cachedVoices.length) return null;
  const female = cachedVoices.find((v) => /female|zira|samantha|victoria|karen/i.test(v.name));
  const male = cachedVoices.find((v) => /male|david|daniel|alex|fred/i.test(v.name));
  if (gender === "female") return female || cachedVoices[0];
  if (gender === "male") return male || cachedVoices[0];
  return cachedVoices[0];
}

// Speak `text` aloud. Calls onStart/onEnd around playback.
export function speak(text, { gender, onStart, onEnd, onError } = {}) {
  if (!synth || !text) return;
  synth.cancel();
  const utter = new SpeechSynthesisUtterance(text);
  const v = pickVoice(gender);
  if (v) utter.voice = v;
  utter.pitch = gender === "female" ? 1.15 : 0.9;
  utter.rate = 1.0;
  utter.onstart = () => onStart && onStart();
  utter.onend = () => onEnd && onEnd();
  utter.onerror = () => (onError ? onError() : onEnd && onEnd());
  synth.speak(utter);
}

// Start a single listen-until-silence recognition pass.
// Returns the recognition instance so the caller can call .stop() early,
// or null if unsupported.
export function startRecognition({ onInterim, onFinal, onError, onEnd }) {
  if (!SpeechRecognitionAPI) {
    onError && onError(new Error("SpeechRecognition unsupported in this browser"));
    return null;
  }
  const recog = new SpeechRecognitionAPI();
  recog.continuous = false;
  recog.interimResults = true;
  recog.lang = "en-US";
  let finalTranscript = "";

  recog.onresult = (e) => {
    let interim = "";
    for (let i = e.resultIndex; i < e.results.length; i++) {
      const t = e.results[i][0].transcript;
      if (e.results[i].isFinal) finalTranscript += t;
      else interim += t;
    }
    onInterim && onInterim(finalTranscript + interim);
  };
  recog.onerror = (e) => onError && onError(e);
  recog.onend = () => {
    const text = finalTranscript.trim();
    onFinal && onFinal(text);
    onEnd && onEnd();
  };

  try {
    recog.start();
  } catch (err) {
    onError && onError(err);
    return null;
  }
  return recog;
}
