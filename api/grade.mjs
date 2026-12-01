// Vercel-style serverless function.
// POST { caseFile: string, transcript: string, diagnosis: string } -> { result: object }

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.status(405).json({ error: "Method not allowed" });
    return;
  }

  const { caseFile, transcript, diagnosis } = req.body || {};
  if (!caseFile || !transcript || !diagnosis) {
    res.status(400).json({ error: "caseFile, transcript, and diagnosis are required" });
    return;
  }

  const systemPrompt = `You are grading a medical student's diagnostic reasoning in a training exercise. You will be given the true case file, the transcript of their interview with the virtual patient, and their submitted diagnosis.

Case file (ground truth):
${caseFile}

Respond ONLY with valid JSON, no markdown fences, no preamble, matching exactly this shape:
{"correct": true or false, "trueDiagnosis": "string", "score": integer 0-10, "whatTheyNailed": "1-2 sentence string", "whatTheyMissed": "1-2 sentence string naming any key history/exam/labs they never asked about", "feedback": "2-3 sentence encouraging but honest teaching note"}`;

  try {
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": process.env.ANTHROPIC_API_KEY,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-haiku-4-5-20251001",
        max_tokens: 500,
        system: systemPrompt,
        messages: [
          {
            role: "user",
            content: `Transcript:\n${transcript}\n\nStudent's submitted diagnosis: "${diagnosis}"`,
          },
        ],
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      res.status(response.status).json({ error: errText });
      return;
    }

    const data = await response.json();
    const raw = (data.content || [])
      .map((b) => (b.type === "text" ? b.text : ""))
      .join("\n")
      .trim();

    let result;
    try {
      result = JSON.parse(raw.replace(/```json|```/g, "").trim());
    } catch (parseErr) {
      result = {
        correct: null,
        trueDiagnosis: "",
        score: null,
        whatTheyNailed: "",
        whatTheyMissed: "",
        feedback: "Couldn't parse grading response — try submitting again.",
      };
    }

    res.status(200).json({ result });
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
}
