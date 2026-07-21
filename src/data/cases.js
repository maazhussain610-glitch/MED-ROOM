// The case bank. Each case has:
// - a short opening line the patient says unprompted
// - a full narrative "case file" given to the AI patient (never shown to the student)
// - structured vitals shown on the chart panel
// - exam/labs text, extracted from the case file, revealed on request
//
// NOTE: these are illustrative textbook vignettes written for a prototype.
// Before real use, have a clinician review them for accuracy, and expand
// the bank well beyond four cases.

export const CASES = [
  {
    id: "appy",
    title: "Acute Appendicitis",
    demographics: "22-year-old female",
    gender: "female",
    openingLine:
      "My stomach's been hurting since last night... it started around my belly button but now it's more on my lower right side. It's getting worse.",
    caseFile: `Patient: 22-year-old female, previously healthy.
HPI: Periumbilical pain that began ~18 hours ago, migrated to RLQ over the last 6 hours, now sharp and constant, worsened by movement/coughing. Nausea, one episode of vomiting. Anorexia since pain started. No diarrhea. Denies vaginal discharge or bleeding. LMP 2 weeks ago, regular cycles, sexually active with one partner, uses condoms.
PMH: none. Meds: none. Allergies: NKDA.
Family Hx: noncontributory. Social: nonsmoker, occasional alcohol, college student.
Exam findings (reveal on request): Low-grade fever 38.1C. Abdomen: RLQ tenderness at McBurney's point, guarding, rebound tenderness, positive Rovsing's sign. No CVA tenderness.
Labs (reveal on request): WBC 14.2 (elevated, left shift). Urinalysis normal. Beta-hCG negative.
True diagnosis: Acute appendicitis.
Teaching points: Classic migratory pain pattern; must rule out ectopic pregnancy in any female of reproductive age with lower abdominal pain (hence beta-hCG); Rovsing's/psoas/obturator signs support appendicitis.`,
    vitals: { HR: "104", BP: "118/76", RR: "18", Temp: "38.1°C", SpO2: "99%" },
  },
  {
    id: "mi",
    title: "Acute Coronary Syndrome",
    demographics: "58-year-old male",
    gender: "male",
    openingLine:
      "I've got this heavy, crushing feeling in the middle of my chest — started about 40 minutes ago while I was mowing the lawn. It's kind of spreading into my left arm and I feel sick to my stomach.",
    caseFile: `Patient: 58-year-old male.
HPI: Substernal chest pressure, 7/10, onset 40 min ago with exertion, radiating to left arm and jaw, associated diaphoresis and nausea, not relieved by rest. No prior similar episodes.
PMH: hypertension, type 2 diabetes, hyperlipidemia. Meds: lisinopril, metformin, atorvastatin (admits inconsistent adherence). Allergies: NKDA.
Family Hx: father had MI at 55. Social: smokes 1 pack/day x30 years, drinks socially.
Exam findings (reveal on request): Diaphoretic, anxious-appearing. Lungs clear. Heart: regular rate, no murmur. No peripheral edema.
Labs/studies (reveal on request): ECG shows ST elevations in leads II, III, aVF (inferior STEMI). Troponin pending but elevated on repeat.
True diagnosis: ST-elevation myocardial infarction (inferior).
Teaching points: Classic ACS risk factors (smoking, diabetes, HTN, family history); time-critical — needs immediate ECG and cath lab activation; inferior MI can cause bradycardia/hypotension, watch for RV involvement.`,
    vitals: { HR: "58", BP: "98/62", RR: "22", Temp: "36.9°C", SpO2: "95%" },
  },
  {
    id: "dka",
    title: "Diabetic Ketoacidosis",
    demographics: "19-year-old female",
    gender: "female",
    openingLine:
      "I feel really thirsty and I've been throwing up since this morning. My stomach hurts and I just feel so tired and out of it.",
    caseFile: `Patient: 19-year-old female with type 1 diabetes.
HPI: 2 days of polyuria, polydipsia, vomiting x4 today, diffuse abdominal pain, fatigue, confusion (patient seems mildly slow to answer). Ran out of insulin 3 days ago (couldn't afford refill). Fruity breath noted by exam if asked.
PMH: type 1 diabetes mellitus x8 years. Meds: insulin (ran out). Allergies: NKDA.
Family Hx: mother has type 2 diabetes. Social: college student, no substance use.
Exam findings (reveal on request): Kussmaul (deep, labored) breathing. Dry mucous membranes, poor skin turgor. Fruity/acetone breath odor. Abdomen mildly tender diffusely, no rebound. Mildly altered, oriented to person only intermittently.
Labs (reveal on request): Glucose 486 mg/dL, blood ketones elevated, venous pH 7.12 (acidotic), bicarbonate 9, potassium 5.6 (will drop with insulin), anion gap markedly elevated.
True diagnosis: Diabetic ketoacidosis (precipitated by insulin nonadherence).
Teaching points: Classic triad — hyperglycemia, ketosis, acidosis; Kussmaul breathing and fruity breath are exam pearls; potassium looks high but total body potassium is depleted — falls fast with insulin, must monitor closely.`,
    vitals: { HR: "118", BP: "102/68", RR: "28 (deep)", Temp: "37.2°C", SpO2: "98%" },
  },
  {
    id: "ectopic",
    title: "Ectopic Pregnancy",
    demographics: "27-year-old female",
    gender: "female",
    openingLine:
      "I've had this sharp pain on my lower right side for a few hours, and I noticed some spotting too. It's really starting to worry me.",
    caseFile: `Patient: 27-year-old female.
HPI: Sharp right lower quadrant pain x6 hours, sudden onset, associated light vaginal spotting. LMP was 7 weeks ago (later than usual for her). Felt briefly dizzy/lightheaded when standing up earlier. No fever. Sexually active, no consistent contraception.
PMH: one prior episode of pelvic inflammatory disease treated 2 years ago. Meds: none. Allergies: NKDA.
Family Hx: noncontributory. Social: nonsmoker.
Exam findings (reveal on request): Mild diffuse lower abdominal tenderness, worse on the right, mild rebound. Cervical motion tenderness on pelvic exam. Orthostatic mild tachycardia when standing.
Labs (reveal on request): Beta-hCG positive (level relatively low for expected gestational age). Bedside ultrasound: no intrauterine pregnancy seen, free fluid in pelvis, possible right adnexal mass.
True diagnosis: Ectopic pregnancy (tubal), with early signs of internal bleeding.
Teaching points: Any reproductive-age woman with abdominal pain needs a pregnancy test; PID history raises ectopic risk; look for hemodynamic instability from intra-abdominal bleeding — this can become a surgical emergency fast.`,
    vitals: { HR: "108", BP: "104/70", RR: "20", Temp: "37.0°C", SpO2: "99%" },
  },
];

export function pickCase(excludeId) {
  const pool = CASES.filter((c) => c.id !== excludeId);
  return pool[Math.floor(Math.random() * pool.length)];
}
