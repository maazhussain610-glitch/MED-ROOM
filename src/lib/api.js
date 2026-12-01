export async function askPatient(caseFile, transcript) {
  const res = await fetch("/api/patient", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ caseFile, transcript }),
  });
  if (!res.ok) {
    let detail = res.statusText;
    try {
      const body = await res.json();
      if (body && body.error) detail = body.error;
    } catch {
      // response wasn't JSON (e.g. a 404 HTML page) - keep statusText
    }
    throw new Error(`(${res.status}) ${detail}`);
  }
  const data = await res.json();
  return data.reply;
}

export async function gradeDiagnosis(caseFile, transcript, diagnosis) {
  const res = await fetch("/api/grade", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ caseFile, transcript, diagnosis }),
  });
  if (!res.ok) throw new Error(`grade API error: ${res.status}`);
  const data = await res.json();
  return data.result;
}
