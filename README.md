# Diagnostic Room

A voice-based virtual patient simulator for med school diagnostic practice.
The student talks to an AI-played patient, has a limited time to gather
history, then submits a diagnosis and gets AI-graded feedback against the
true case.

## What's in this build

- Voice interview: tap the mic, ask the patient questions out loud, hear
  it answer (browser speech-to-text + text-to-speech)
- Live captions of the conversation
- 60-second timer with an urgency indicator
- A chart panel with vitals, and click-to-reveal physical exam / labs
- 4 cases (appendicitis, ACS/MI, DKA, ectopic pregnancy)
- AI-graded diagnosis at the end, with what you nailed / missed
- Uses **Claude Haiku** (Anthropic's cheapest model) to stretch free trial
  credits as far as possible

## Structure

```
package.json
vite.config.js
vercel.json           <- tells Vercel this is a Vite app (prevents
                          framework auto-detection mistakes)
index.html
.env.example
api/
  patient.mjs          POST { caseFile, transcript } -> { reply }
  grade.mjs             POST { caseFile, transcript, diagnosis } -> { result }
src/
  data/cases.js         The case bank
  lib/api.js            Client wrappers that call /api/patient, /api/grade
  lib/speech.js          Web Speech API helpers (speech-to-text + text-to-speech)
  components/
    PatientChart.jsx     Left panel: demographics, vitals, exam/labs reveal
    VoiceStage.jsx        Center panel: orb, mic button, live captions
    DiagnosisPanel.jsx    Diagnosis dictation/typing + submit
    ResultPanel.jsx        Grading result screen
  App.jsx                State machine tying it all together
  main.jsx                Entry point
  styles.css               Design tokens + component styles
```

Everything the app needs is here — nothing is missing or stubbed out.

## Deploy for free with GitHub + Vercel

**1. Get the code onto GitHub**

- Unzip this folder.
- Go to github.com → **New repository** → give it a name → **Create**.
- On the new repo's page, click **"uploading an existing file"**, then
  drag in *every file and folder* from the unzipped folder (`package.json`,
  `vite.config.js`, `vercel.json`, `index.html`, `.env.example`, the `api/`
  folder, and the `src/` folder). Commit the upload.
  - (If you're comfortable with git instead: `git init`, `git add .`,
    `git commit -m "init"`, then `git remote add origin <your repo URL>`,
    `git push -u origin main`.)

**2. Import it into Vercel**

- Go to vercel.com → **Add New... → Project**.
- Choose **Continue with GitHub** if you haven't linked it yet, then
  select this repo and click **Import**.
- Vercel should show **Framework Preset: Vite** automatically (the
  `vercel.json` in this repo forces this, so it shouldn't default to
  something else like Angular).
- Before clicking Deploy, open **Environment Variables** and add:
  - Key: `ANTHROPIC_API_KEY`
  - Value: your key from console.anthropic.com (starts with `sk-ant-`)
- Click **Deploy**.

**3. Try it**

- Open the `.vercel.app` URL Vercel gives you.
- Tap the mic, ask the patient something. If it doesn't respond, the
  patient's caption bubble will now show the *actual* error (e.g. a 401
  means the API key isn't set correctly, or wasn't set before this
  deploy — env vars only apply to deploys made *after* you add them).

## Local development (optional)

```bash
npm install
cp .env.example .env
# put your real key in .env
npm run dev
```

## Known gaps / suggested next steps

- **Case bank is small (4 cases)** and was written for a prototype, not
  reviewed by a clinician. Before real use, get a clinical accuracy review
  and expand the bank well beyond 4.
- **Voice quality** relies on the browser's built-in Web Speech API, which
  is inconsistent across browsers (best in Chrome/Edge) and doesn't sound
  very natural. A dedicated STT/TTS provider would improve both.
- **No persistence** — sessions and results aren't saved. Would need a
  database (and probably auth) to track a cohort's progress over time.
- **No running differential list** — it's one final diagnosis at the end
  right now, rather than a build-as-you-go differential.
- **Mobile layout** hasn't been tuned for narrow screens.
