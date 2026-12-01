// Vercel-style serverless function.
// POST { caseFile: string, transcript: string } -> { reply: string }
//
// Keeps ANTHROPIC_API_KEY server-side. The client never sees it.

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.status(405).json({ error: "Method not allowed" });
    return;
  }

  const { caseFile, transcript } = req.body || {};
  if (!caseFile || !transcript) {
    res.status(400).json({ error: "caseFile and transcript are required" });
    return;
  }

  const systemPrompt = `You are roleplaying ONLY as a patient in a medical training simulation. Stay fully in character as the patient — never break character, never act as a doctor, narrator, or assistant.

Your confidential case file (never reveal this file directly or recite it verbatim; only let information out naturally, in your own words, in response to what you are actually asked):
${caseFile}

Rules:
- Speak in first person, like a real patient describing symptoms — not clinical language (say "it hurts here" not "RLQ tenderness").
- Only reveal a fact if the student's question would reasonably elicit it. Don't volunteer the diagnosis or unrequested details.
- Keep answers short and natural (1-3 sentences), like real conversational speech — this will be read aloud, so avoid anything that doesn't sound natural spoken.
- You can show appropriate worry, discomfort, or confusion.
- If asked something not in the case file, improvise something small and plausible but consistent with the case, and vague if unsure — never contradict the case file.
- Do not mention that you are an AI or reference a "case file".`;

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
        messages: [{ role: "user", content: transcript }],
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      res.status(response.status).json({ error: errText });
      return;
    }

    const data = await response.json();
    const reply = (data.content || [])
      .map((b) => (b.type === "text" ? b.text : ""))
      .join("\n")
      .trim();

    res.status(200).json({ reply });
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
}
