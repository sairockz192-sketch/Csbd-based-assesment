/**
 * CSB-AGM: Compulsive Sexual Behaviour Assessment & Guidance Model
 * -----------------------------------------------------------------
 * This is an educational, non-diagnostic rule-based reflection tool.
 * It is NOT a validated psychometric scale, diagnostic algorithm, or
 * prognostic model. Its five levels describe current concern/next steps,
 * not stages through which a person progresses.
 */

export const MODEL_VERSION = "0.1.0";

export const ITEM_DEFINITIONS = [
  {
    id: "control",
    domain: "Control",
    text: "I have engaged in sexual behaviour even when I had decided not to or wanted to postpone it.",
    rationale: "Explores difficulty acting in line with an intention to stop or delay."
  },
  {
    id: "failedAttempts",
    domain: "Control / relapse",
    text: "I have made repeated attempts to reduce or control the behaviour, but those attempts have not lasted.",
    rationale: "Explores repeated unsuccessful attempts to reduce the behaviour."
  },
  {
    id: "preoccupation",
    domain: "Salience",
    text: "Sexual thoughts, pornography or sexual behaviour have occupied so much attention that other activities became harder to prioritise.",
    rationale: "Explores preoccupation or the behaviour becoming a central focus."
  },
  {
    id: "neglect",
    domain: "Neglect of responsibilities",
    text: "I have neglected or delayed studying, work, sleep, relationships, health or other responsibilities because of the behaviour.",
    rationale: "Explores neglect of important areas of life."
  },
  {
    id: "adverseConsequences",
    domain: "Continuation despite consequences",
    text: "I have continued the behaviour even after noticing unwanted consequences.",
    rationale: "Explores continuation despite adverse consequences."
  },
  {
    id: "lowSatisfaction",
    domain: "Diminished satisfaction",
    text: "I have sometimes continued repeating the behaviour even when it gave me little or no satisfaction.",
    rationale: "Explores repetition despite little or no satisfaction."
  },
  {
    id: "impairment",
    domain: "Functional impact",
    text: "Overall, this pattern has meaningfully affected my daily functioning.",
    rationale: "Explores impact in educational, occupational, personal, family or social life."
  },
  {
    id: "nonMoralDistress",
    domain: "Distress",
    text: "I feel distressed because I struggle to control the behaviour or because of its consequences—not only because I believe the behaviour is morally wrong.",
    rationale: "Separates clinically relevant distress from distress based only on moral disapproval."
  }
];

const LEVELS = {
  1: {
    label: "Low current concern",
    summary: "Your answers show few current indicators of impaired control or functional impact.",
    action: "No disorder is implied. Keep a balanced view of sexual health. Seek advice if the pattern changes or begins affecting daily life.",
    color: "green"
  },
  2: {
    label: "Cue-linked pattern",
    summary: "The behaviour may be associated with particular situations, emotions or routines, while reported control and functioning are broadly preserved.",
    action: "Try changing high-risk cues, especially device use and bedtime routines. Track the pattern rather than judging yourself by frequency.",
    color: "green"
  },
  3: {
    label: "Emerging control difficulty",
    summary: "Some indicators of difficulty controlling or reducing the behaviour are present, but the answers do not show a strong combination of persistent impairment and control problems.",
    action: "A structured self-management plan may help. Consider a clinician if the pattern persists, distress increases or functioning deteriorates.",
    color: "amber"
  },
  4: {
    label: "Meaningful functional impact",
    summary: "Reported control difficulty is accompanied by meaningful impact or distress. This warrants a professional assessment; it does not establish CSBD.",
    action: "Arrange an appointment with a psychiatrist or clinical psychologist familiar with sexual behaviour. Take the generated report and diary summary.",
    color: "amber"
  },
  5: {
    label: "High concern / prompt assessment",
    summary: "Your answers indicate a strong combination of impaired control and substantial functional consequences. A timely professional assessment is recommended.",
    action: "Arrange a prompt clinical assessment. If you are in immediate danger, may harm yourself or someone else, or cannot keep yourself safe, contact local emergency services or attend the nearest emergency department.",
    color: "red"
  }
};

const RATING_VALUES = new Set([0, 1, 2, 3]);

function isOften(value) {
  return Number(value) >= 2;
}

function hasValue(value) {
  return value !== undefined && value !== null && String(value).trim() !== "";
}


function buildBehaviouralFormulation(data) {
  const triggers = Array.isArray(data.triggers) ? data.triggers : [];
  const notes = [];
  if (triggers.some(value => /bedtime|phone/i.test(value))) {
    notes.push("Bedtime or phone use may be functioning as a learned cue. Consider changing the environment and separating phone use from the sleep routine.");
  }
  if (triggers.some(value => /boredom/i.test(value))) {
    notes.push("Boredom or low stimulation is reported as a trigger. Plan an easy, non-screen alternative for predictable idle periods.");
  }
  if (triggers.some(value => /stress|academic/i.test(value))) {
    notes.push("Stress or academic pressure is reported as a trigger. Assess whether the behaviour is being used for short-term relief and build another decompression strategy.");
  }
  if (triggers.some(value => /loneliness|emotional/i.test(value))) {
    notes.push("Loneliness or emotional discomfort is reported as a trigger. Consider social connection and emotion-regulation strategies alongside habit changes.");
  }
  if (triggers.some(value => /arousal|sexual thoughts/i.test(value))) {
    notes.push("Sexual arousal or spontaneous thoughts are reported as triggers. Sexual thoughts and arousal are normal experiences; the clinical question is whether behaviour remains controllable and whether it causes impairment.");
  }
  if (data.postBehaviourFeeling === "reliefRegret") {
    notes.push("Relief followed by regret can fit a short-term relief / longer-term consequence loop. Explore what immediate feeling the behaviour changes, without assuming a specific neurochemical mechanism.");
  }
  if (data.busyEffect === "yes" || data.busyEffect === "sometimes") {
    notes.push("The urge reportedly decreases when you are occupied. This suggests context matters and makes planned activity, social contact and a structured bedtime routine reasonable experiments.");
  }
  if (data.abstinenceDifficulty === "restlessness" && ["min30_45", "min45_60", "over60urge", "variable"].includes(data.urgeDuration)) {
    notes.push("Restlessness may last for a sustained period. Urge duration alone does not establish withdrawal or CSBD; practise delaying a response and observe the urge without requiring it to disappear.");
  }
  if (!notes.length) {
    notes.push("The current answers do not identify a dominant trigger or reinforcement pattern. A brief diary may help identify context before drawing conclusions.");
  }
  return notes;
}

/**
 * Classifies the current self-reported pattern using transparent heuristics.
 * No point total is treated as a validated cut-off.
 */
export function classifyAssessment(data) {
  const ratings = data?.ratings ?? {};
  const requiredIds = ITEM_DEFINITIONS.map(item => item.id);
  const missing = requiredIds.filter(id => !RATING_VALUES.has(Number(ratings[id])));

  if (missing.length) {
    return {
      complete: false,
      missing,
      message: "Complete all eight reflection items to generate the summary."
    };
  }

  const r = Object.fromEntries(requiredIds.map(id => [id, Number(ratings[id])]));
  const duration = data.duration || "unknown";
  const durationAtLeastSixMonths = duration === "6to12months" || duration === "over12months";
  const controlDifficulty = isOften(r.control) || isOften(r.failedAttempts);

  const manifestations = {
    repeatedUnsuccessfulAttempts: isOften(r.failedAttempts),
    preoccupation: isOften(r.preoccupation),
    neglect: isOften(r.neglect),
    continuationDespiteConsequences: isOften(r.adverseConsequences),
    littleOrNoSatisfaction: isOften(r.lowSatisfaction)
  };
  const manifestationCount = Object.values(manifestations).filter(Boolean).length;

  const impactAreas = Array.isArray(data.impactAreas) ? data.impactAreas : [];
  const impactLevel = data.impactLevel || "none";
  const hasReportedImpactArea = impactAreas.length > 0;
  const meaningfulImpact = isOften(r.impairment) ||
    ((impactLevel === "moderate" || impactLevel === "major") && hasReportedImpactArea);
  const substantialImpact = impactLevel === "major" ||
    (isOften(r.impairment) && impactAreas.length >= 2);

  const distressSource = data.distressSource || "notSure";
  const distressNotOnlyMoral = isOften(r.nonMoralDistress) && ["consequences", "mixed"].includes(distressSource);
  const moralDistressOnly = distressSource === "moralOnly" && !meaningfulImpact;
  const cueCount = Array.isArray(data.triggers) ? data.triggers.length : 0;
  const contextDependent = cueCount > 0 || data.busyEffect === "yes" || data.busyEffect === "sometimes";

  // Five concern levels. These are decision-support bands, not clinical stages.
  let level = 1;
  if (controlDifficulty && meaningfulImpact && substantialImpact && manifestationCount >= 2) {
    level = 5;
  } else if (controlDifficulty && (meaningfulImpact || distressNotOnlyMoral) && manifestationCount >= 1) {
    level = 4;
  } else if (controlDifficulty || manifestationCount >= 2 || (isOften(r.preoccupation) && isOften(r.nonMoralDistress))) {
    level = 3;
  } else if (contextDependent) {
    level = 2;
  }

  const riskFlags = [];
  if (data.moodSleepChange === "yes") {
    riskFlags.push({
      severity: "prompt",
      title: "Possible mood / sleep episode",
      message: "A sudden increase in sexual drive with reduced need for sleep, elevated or irritable mood, increased energy or risky behaviour deserves prompt assessment. This may have explanations other than CSBD."
    });
  } else if (data.moodSleepChange === "unsure") {
    riskFlags.push({
      severity: "note",
      title: "Clarify mood and sleep changes",
      message: "Mention any periods of unusually high energy, reduced need for sleep, elevated or irritable mood, or risky behaviour to the clinician."
    });
  }

  if (data.safetyConcern === "yes") {
    riskFlags.push({
      severity: "urgent",
      title: "Safety concern selected",
      message: "Please discuss this promptly with a healthcare professional. If anyone is in immediate danger, seek emergency help now. Respect consent and personal boundaries at all times."
    });
  }

  if (data.injuryConcern === "yes") {
    riskFlags.push({
      severity: "prompt",
      title: "Physical symptoms or injury",
      message: "Arrange medical assessment for pain, bleeding, skin injury, swelling or other persistent physical symptoms."
    });
  }

  if (data.medicationChange === "yes") {
    riskFlags.push({
      severity: "note",
      title: "Medication / substance context",
      message: "Discuss recent medication changes or substance use with the clinician. Do not stop prescribed medication without medical advice."
    });
  }

  const icd11Review = {
    persistentPatternSixMonths: durationAtLeastSixMonths,
    selfReportedControlDifficulty: controlDifficulty,
    atLeastOneBehaviouralManifestation: manifestationCount >= 1,
    meaningfulImpactOrNonMoralDistress: meaningfulImpact || distressNotOnlyMoral,
    distressOnlyMoralDisapproval: moralDistressOnly
  };

  const levelInfo = LEVELS[level];
  const total = requiredIds.reduce((sum, id) => sum + r[id], 0);
  const max = requiredIds.length * 3;
  const domainScores = {
    control: r.control + r.failedAttempts,
    salience: r.preoccupation,
    consequences: r.neglect + r.adverseConsequences + r.impairment,
    satisfaction: r.lowSatisfaction,
    distress: r.nonMoralDistress
  };

  return {
    complete: true,
    modelVersion: MODEL_VERSION,
    level,
    levelInfo,
    total,
    max,
    ratings: r,
    manifestations,
    manifestationCount,
    controlDifficulty,
    meaningfulImpact,
    substantialImpact,
    distressNotOnlyMoral,
    moralDistressOnly,
    durationAtLeastSixMonths,
    impactAreas,
    impactLevel,
    domainScores,
    icd11Review,
    riskFlags,
    formulation: buildBehaviouralFormulation(data),
    profile: {
      triggerLabels: data.triggerLabels || [],
      pornographyUse: data.pornographyUse || "not stated",
      behaviourTypes: Array.isArray(data.behaviourTypes) ? data.behaviourTypes : [],
      episodeDuration: data.episodeDuration || "not stated",
      postBehaviourFeeling: data.postBehaviourFeeling || "not stated",
      goal: data.goal || "not stated",
      studyResponse: data.studyResponse || "not stated",
      busyEffect: data.busyEffect || "not stated",
      abstinenceDifficulty: data.abstinenceDifficulty || "not stated",
      urgeDuration: data.urgeDuration || "not stated",
      daysPerWeek: data.daysPerWeek ?? "not stated",
      episodesPerDay: data.episodesPerDay ?? "not stated",
      duration,
      distressSource,
      impactLevel: data.impactLevel || "not stated"
    },
    generatedAt: new Date().toISOString()
  };
}

export function createClinicianReport(data, result, diary = []) {
  if (!result?.complete) return "Assessment incomplete.";
  const p = result.profile;
  const lines = [
    "CSB-AGM — SELF-REPORTED CLINICIAN PREPARATION SUMMARY",
    `Model version: ${result.modelVersion}`,
    `Generated: ${new Date(result.generatedAt).toLocaleString()}`,
    "",
    "IMPORTANT: This is a non-diagnostic, unvalidated self-reflection tool. It does not diagnose or predict CSBD.",
    "",
    `Current concern band: Level ${result.level} — ${result.levelInfo.label}`,
    result.levelInfo.summary,
    "",
    "BEHAVIOURAL HISTORY",
    `Pattern duration: ${labelDuration(p.duration)}`,
    `Masturbation days per week (self-estimate): ${p.daysPerWeek}`,
    `Episodes per day (self-estimate): ${p.episodesPerDay}`,
    `Behaviours involved: ${(data.behaviourTypes || []).join(", ") || "Not stated"}`,
    `Pornography use: ${p.pornographyUse}`,
    `Typical episode duration: ${p.episodeDuration}`,
    `Triggers: ${(p.triggerLabels || []).join(", ") || "Not stated"}`,
    `After behaviour: ${p.postBehaviourFeeling}`,
    `Personal goal: ${p.goal}`,
    "",
    "POTENTIAL BEHAVIOURAL FORMULATION (HYPOTHESES TO DISCUSS, NOT CAUSAL FINDINGS)",
    ...result.formulation.map(note => `- ${note}`),
    "",
    "CONTROL / IMPACT QUESTIONS",
    `Study response when urge occurs: ${labelOption(p.studyResponse)}`,
    `Urges decrease when occupied: ${labelOption(p.busyEffect)}`,
    `Most difficult part of abstaining: ${labelOption(p.abstinenceDifficulty)}`,
    `Typical urge duration: ${labelOption(p.urgeDuration)}`,
    `Areas affected: ${result.impactAreas.join(", ") || "None selected"}`,
    `Impact rating: ${p.impactLevel || data.impactLevel || "Not stated"}`,
    `Source of distress: ${labelOption(p.distressSource)}`,
    "",
    "REFLECTION ITEM RATINGS (0 = Never; 1 = Occasionally; 2 = Often; 3 = Very often)",
    ...ITEM_DEFINITIONS.map(item => `${item.domain}: ${item.text}\n  Rating: ${result.ratings[item.id]}/3`),
    "",
    "ICD-11-ALIGNED TOPICS TO REVIEW WITH THE CLINICIAN (NOT A DIAGNOSTIC CHECKLIST)",
    `Persistent pattern for six months or longer: ${yesNo(result.icd11Review.persistentPatternSixMonths)}`,
    `Self-reported control difficulty: ${yesNo(result.icd11Review.selfReportedControlDifficulty)}`,
    `At least one behavioural manifestation endorsed often: ${yesNo(result.icd11Review.atLeastOneBehaviouralManifestation)}`,
    `Meaningful impairment or non-moral distress reported: ${yesNo(result.icd11Review.meaningfulImpactOrNonMoralDistress)}`,
    `Distress appears solely related to moral disapproval: ${yesNo(result.icd11Review.distressOnlyMoralDisapproval)}`,
    "",
    "ADDITIONAL CLINICAL CONTEXT",
    `Mood/sleep change: ${labelOption(data.moodSleepChange || "not stated")}`,
    `Medication/substance change: ${labelOption(data.medicationChange || "not stated")}`,
    `Physical injury or symptoms: ${labelOption(data.injuryConcern || "not stated")}`,
    `Safety/boundary concern: ${labelOption(data.safetyConcern || "not stated")}`,
    "",
    "DAILY TRACKER SUMMARY",
    `Entries recorded: ${diary.length}`,
    ...diary.slice(-14).map((entry, index) => `${index + 1}. ${entry.date}: urge ${entry.urge}/10; acted: ${entry.acted}; minutes affected: ${entry.minutesAffected}; trigger: ${entry.trigger || "not stated"}`),
    "",
    "Suggested discussion: clarify ICD-11 criteria, differential diagnoses (including mood episodes, anxiety/depression, ADHD/OCD where clinically indicated), medication/substance context, sexual health, and treatment preferences.",
    "The concern band is generated by transparent prototype rules and must not be interpreted as a probability, diagnosis, or validated severity score."
  ];
  return lines.join("\n");
}

function labelDuration(value) {
  return ({ under6months: "Less than 6 months", "6to12months": "6–12 months", over12months: "More than 12 months" })[value] || "Not stated";
}
function labelOption(value) {
  const map = {
    none: "None", yes: "Yes", no: "No", sometimes: "Sometimes", unsure: "Not sure",
    moralOnly: "Mainly moral or religious guilt/disapproval", consequences: "Loss of control or consequences",
    mixed: "A mixture of consequences and moral concerns", notDistressed: "Not distressed",
    leaveStudy: "Leave studying to access pornography/sexual content",
    distracted: "Continue studying but thoughts repeatedly distract me",
    anticipate: "Postpone studying because I anticipate doing it later",
    no: "No major study disruption", physicalArousal: "Physical sexual arousal",
    repetitiveThoughts: "Repetitive sexual thoughts", restlessness: "Restlessness or irritability",
    sleepRelax: "Feeling that I need it to relax or sleep", controlGoal: "Regain control without necessarily stopping masturbation",
    pornFree: "Stop pornography but maintain masturbation", abstainBoth: "Abstain from both pornography and masturbation",
    unsureGoal: "Not sure", reliefRegret: "Relief followed by regret", satisfied: "Satisfied and relaxed",
    exhausted: "Mentally exhausted or unmotivated", noChange: "No particular change",
    under15: "Less than 15 minutes", min15_30: "15–30 minutes", min30_60: "30–60 minutes",
    over60: "More than 60 minutes", variable30_45: "Variable, around 30–45 minutes",
    less15: "Less than 15 minutes", min15_30urge: "15–30 minutes", min30_45: "30–45 minutes",
    min45_60: "45–60 minutes", over60urge: "More than 60 minutes / repeatedly throughout the day",
    never: "Never", rarely: "Rarely", sometimesUse: "Sometimes", usually: "Usually", always: "Almost always",
    low: "Low", moderate: "Moderate", major: "Major", notSure: "Not sure"
  };
  return map[value] || String(value || "Not stated");
}
function yesNo(value) { return value ? "Reported" : "Not reported"; }

export function summarizeDiary(entries = []) {
  if (!entries.length) return null;
  const n = entries.length;
  const acted = entries.filter(entry => entry.acted === "yes").length;
  const averageUrge = entries.reduce((sum, entry) => sum + Number(entry.urge || 0), 0) / n;
  const minutes = entries.reduce((sum, entry) => sum + Number(entry.minutesAffected || 0), 0);
  return { entries: n, acted, averageUrge: Number(averageUrge.toFixed(1)), minutesAffected: minutes };
}
