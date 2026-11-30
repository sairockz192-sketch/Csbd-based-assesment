import {
  ITEM_DEFINITIONS,
  MODEL_VERSION,
  classifyAssessment,
  createClinicianReport,
  summarizeDiary
} from "./model.js";

const STORAGE_KEY = "csb-agm-v1-local-data";
const form = document.querySelector("#assessmentForm");
const ratingHost = document.querySelector("#ratingQuestions");
const resultsPanel = document.querySelector("#resultsPanel");
const resultContent = document.querySelector("#resultContent");
const formError = document.querySelector("#formError");
const saveLocally = document.querySelector("#saveLocally");
const diaryForm = document.querySelector("#diaryForm");
const diaryHost = document.querySelector("#diaryEntries");
const diarySummaryHost = document.querySelector("#diarySummary");

let currentAssessment = null;
let currentResult = null;
let diaryEntries = [];
let locallySaved = false;

const ratingLabels = ["Never", "Occasionally", "Often", "Very often"];

function renderRatingQuestions() {
  ratingHost.innerHTML = ITEM_DEFINITIONS.map((item, index) => `
    <div class="rating-item">
      <div class="rating-copy">
        <strong>${index + 1}. ${escapeHtml(item.text)}</strong>
        <small>${escapeHtml(item.domain)}</small>
      </div>
      <div class="rating-options" role="radiogroup" aria-label="Rating for item ${index + 1}">
        ${ratingLabels.map((label, value) => `
          <label title="${label}">
            <input type="radio" name="rating_${item.id}" value="${value}" ${value === 0 ? "required" : ""}>
            <span>${value} · ${label}</span>
          </label>
        `).join("")}
      </div>
    </div>
  `).join("");
}

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);
}

function readForm(formElement) {
  const fd = new FormData(formElement);
  const data = {};
  for (const [key, value] of fd.entries()) {
    if (key === "triggers" || key === "impactAreas" || key === "behaviourTypes") {
      data[key] ??= [];
      data[key].push(value);
    } else if (key.startsWith("rating_")) {
      data.ratings ??= {};
      data.ratings[key.slice(7)] = Number(value);
    } else {
      data[key] = value;
    }
  }
  data.triggerLabels = data.triggers || [];
  if (data.impactAreas?.includes("None")) {
    data.impactAreas = data.impactAreas.filter(item => item !== "None");
  }
  return data;
}

function renderResult(data, result) {
  const level = result.levelInfo;
  const reviewRows = [
    ["Pattern for six months or longer", result.icd11Review.persistentPatternSixMonths],
    ["Self-reported control difficulty", result.icd11Review.selfReportedControlDifficulty],
    ["At least one behavioural manifestation", result.icd11Review.atLeastOneBehaviouralManifestation],
    ["Meaningful impact or non-moral distress", result.icd11Review.meaningfulImpactOrNonMoralDistress],
    ["Distress solely due to moral disapproval", result.icd11Review.distressOnlyMoralDisapproval]
  ];
  const domainRows = [
    ["Control", result.domainScores.control, 6],
    ["Salience", result.domainScores.salience, 3],
    ["Consequences / impact", result.domainScores.consequences, 9],
    ["Satisfaction", result.domainScores.satisfaction, 3],
    ["Distress", result.domainScores.distress, 3]
  ];
  const flags = result.riskFlags.length ? `
    <div class="result-box">
      <h4>Additional clinical flags</h4>
      ${result.riskFlags.map(flag => `
        <div class="flag ${flag.severity === "urgent" ? "urgent" : ""}">
          <strong>${escapeHtml(flag.title)}</strong><p>${escapeHtml(flag.message)}</p>
        </div>
      `).join("")}
    </div>` : "";

  resultContent.innerHTML = `
    <div class="result-hero ${level.color}">
      <div class="level-kicker">Current concern guide · Level ${result.level} of 5</div>
      <h3 class="level-title">${escapeHtml(level.label)}</h3>
      <p>${escapeHtml(level.summary)}</p>
      <div class="result-meta">
        <span class="meta-chip">Reflection item total: ${result.total}/24 · not a validated score</span>
        <span class="meta-chip">Pattern duration: ${escapeHtml(durationLabel(data.duration))}</span>
        <span class="meta-chip">Model v${MODEL_VERSION}</span>
      </div>
    </div>
    <div class="result-grid">
      <div class="result-box">
        <h4>What this suggests</h4>
        <p>${escapeHtml(level.action)}</p>
        <p><strong>Behaviours involved:</strong> ${escapeHtml((data.behaviourTypes || []).join(", ") || "Not specified")}</p>
        <p><strong>Reported triggers:</strong> ${escapeHtml((data.triggerLabels || []).join(", ") || "Not specified")}</p>
        <p><strong>Immediate response:</strong> ${escapeHtml(feelingLabel(data.postBehaviourFeeling))}</p>
        <p><strong>Personal goal:</strong> ${escapeHtml(goalLabel(data.goal))}</p>
        <p><strong>Areas affected:</strong> ${escapeHtml((result.impactAreas || []).join(", ") || "None selected")}</p>
      </div>
      <div class="result-box">
        <h4>Domain profile</h4>
        ${domainRows.map(([label, value, max]) => `
          <div class="domain-bar"><span>${label}</span><div class="bar-track"><div class="bar-fill" style="width:${Math.min(100, value / max * 100)}%"></div></div><b>${value}/${max}</b></div>
        `).join("")}
        <p class="small-note">These bars summarise your answers; they are not norm-referenced or clinically validated.</p>
      </div>
      <div class="result-box">
        <h4>Potential behavioural formulation</h4>
        <p class="small-note">These are hypotheses from your answers, not proof of a cause or a diagnosis.</p>
        <ul>${result.formulation.map(note => `<li>${escapeHtml(note)}</li>`).join("")}</ul>
      </div>
      <div class="result-box">
        <h4>ICD-11 topics to discuss with a clinician</h4>
        <div class="review-list">
          ${reviewRows.map(([label, yes]) => `<div class="review-item"><span>${label}</span><b class="${yes ? "reported" : "not-reported"}">${yes ? "Reported" : "Not reported"}</b></div>`).join("")}
        </div>
        <p class="small-note">This is not an ICD-11 checklist or diagnostic decision. A clinician must assess the full context and exclusions.</p>
      </div>
      <div class="result-box">
        <h4>Important interpretation</h4>
        <ul>
          <li>Frequency of masturbation or pornography use alone does not establish CSBD.</li>
          <li>Urges or restlessness during abstinence do not prove physiological withdrawal.</li>
          <li>Distress arising only from moral disapproval is not enough for an ICD-11 CSBD diagnosis.</li>
          <li>The concern level describes the present self-reported pattern; it does not predict progression.</li>
        </ul>
      </div>
      ${flags}
    </div>
  `;
}

function durationLabel(value) {
  return ({ under6months: "Less than 6 months", "6to12months": "6–12 months", over12months: "More than 12 months" })[value] || "Not specified";
}
function feelingLabel(value) {
  return ({ reliefRegret: "Relief followed by regret", satisfied: "Satisfied and relaxed", exhausted: "Mentally exhausted or unmotivated", noChange: "No particular change" })[value] || "Not specified";
}
function goalLabel(value) {
  return ({ controlGoal: "Regain control without necessarily stopping masturbation", pornFree: "Stop pornography but maintain masturbation", abstainBoth: "Abstain from both", unsureGoal: "Not sure" })[value] || "Not specified";
}

function showView(viewId) {
  document.querySelectorAll(".view").forEach(view => {
    const active = view.id === viewId;
    view.classList.toggle("active-view", active);
    view.hidden = !active;
  });
  document.querySelectorAll(".nav-button").forEach(button => {
    button.classList.toggle("active", button.dataset.view === viewId);
  });
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function getReport() {
  return createClinicianReport(currentAssessment, currentResult, diaryEntries);
}

function downloadText(filename, text, mime = "text/plain") {
  const blob = new Blob([text], { type: `${mime};charset=utf-8` });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}

function saveLocalData() {
  if (!locallySaved) return;
  try {
    const payload = {
      schemaVersion: 1,
      savedAt: new Date().toISOString(),
      assessment: currentAssessment,
      diary: diaryEntries
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch (error) {
    document.querySelector("#dataMessage").textContent = "Local saving failed. Your browser may have storage disabled or full.";
  }
}

function hydrateAssessmentForm(data) {
  if (!data) return;
  for (const [name, value] of Object.entries(data)) {
    if (["ratings", "triggers", "triggerLabels", "impactAreas", "behaviourTypes"].includes(name)) continue;
    const controls = form.querySelectorAll(`[name="${CSS.escape(name)}"]`);
    controls.forEach(control => {
      if (control.type === "radio") control.checked = String(value) === control.value;
      else if (control.type === "checkbox") control.checked = Array.isArray(value) && value.includes(control.value);
      else if (value !== undefined && value !== null) control.value = String(value);
    });
  }
  for (const [id, value] of Object.entries(data.ratings || {})) {
    const control = form.querySelector(`[name="rating_${CSS.escape(id)}"][value="${Number(value)}"]`);
    if (control) control.checked = true;
  }
  for (const field of ["triggers", "impactAreas", "behaviourTypes"]) {
    const selected = data[field] || [];
    form.querySelectorAll(`[name="${field}"]`).forEach(control => {
      control.checked = selected.includes(control.value);
    });
  }
}

function localDateString(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function loadLocalData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const payload = JSON.parse(raw);
    if (payload?.schemaVersion !== 1) return;
    diaryEntries = Array.isArray(payload.diary) ? payload.diary : [];
    if (payload.assessment?.ratings) {
      currentAssessment = payload.assessment;
      hydrateAssessmentForm(currentAssessment);
      currentResult = classifyAssessment(currentAssessment);
      if (currentResult.complete) {
        renderResult(currentAssessment, currentResult);
        resultsPanel.hidden = false;
      }
    }
    renderDiary();
    saveLocally.checked = true;
    locallySaved = true;
  } catch (error) {
    console.warn("Could not read local CSB-AGM data", error);
  }
}

function renderDiary() {
  const summary = summarizeDiary(diaryEntries);
  diarySummaryHost.innerHTML = summary ? `
    <div class="stat-card"><strong>${summary.entries}</strong><span>Diary entries</span></div>
    <div class="stat-card"><strong>${summary.acted}</strong><span>Entries where behaviour occurred</span></div>
    <div class="stat-card"><strong>${summary.averageUrge}/10</strong><span>Average urge rating</span></div>
    <div class="stat-card"><strong>${summary.minutesAffected}</strong><span>Total minutes affected</span></div>
  ` : "";
  if (!diaryEntries.length) {
    diaryHost.innerHTML = '<p class="empty-state">No diary entries yet.</p>';
    return;
  }
  diaryHost.innerHTML = [...diaryEntries].reverse().map(entry => `
    <div class="diary-entry">
      <strong>${escapeHtml(entry.date)}</strong>
      <span>Urge: ${Number(entry.urge)}/10 · Behaviour: ${escapeHtml(entry.acted)}</span>
      <span>Time affected: ${Number(entry.minutesAffected)} min</span>
      <span>Trigger: ${escapeHtml(entry.trigger || "Not stated")}</span>
      <span>Helpful response: ${escapeHtml(entry.helpfulResponse || "Not stated")}</span>
    </div>
  `).join("");
}

function exportAllData() {
  const payload = {
    product: "CSB-AGM",
    modelVersion: MODEL_VERSION,
    exportedAt: new Date().toISOString(),
    note: "Sensitive self-reported data. Store securely. This export is not a diagnosis.",
    assessment: currentAssessment,
    diary: diaryEntries
  };
  downloadText("csb-agm-private-data.json", JSON.stringify(payload, null, 2), "application/json");
}

function clearLocalData() {
  try {
    localStorage.removeItem(STORAGE_KEY);
    locallySaved = false;
    saveLocally.checked = false;
    document.querySelector("#dataMessage").textContent = "Saved data on this browser has been cleared.";
  } catch (error) {
    document.querySelector("#dataMessage").textContent = "The browser did not allow local data to be cleared.";
  }
}

renderRatingQuestions();
loadLocalData();

// Navigation
for (const button of document.querySelectorAll(".nav-button")) {
  button.addEventListener("click", () => showView(button.dataset.view));
}

// Assessment
form.addEventListener("submit", event => {
  event.preventDefault();
  formError.textContent = "";
  if (!form.reportValidity()) return;
  const data = readForm(form);
  const result = classifyAssessment(data);
  if (!result.complete) {
    formError.textContent = "Please rate all eight reflection items before generating the summary.";
    return;
  }
  currentAssessment = data;
  currentResult = result;
  renderResult(data, result);
  resultsPanel.hidden = false;
  resultsPanel.scrollIntoView({ behavior: "smooth", block: "start" });
  saveLocalData();
});

form.addEventListener("reset", () => {
  window.setTimeout(() => {
    resultsPanel.hidden = true;
    currentAssessment = null;
    currentResult = null;
    formError.textContent = "";
    saveLocalData();
  }, 0);
});

document.querySelector("#editAssessment").addEventListener("click", () => {
  resultsPanel.hidden = true;
  form.scrollIntoView({ behavior: "smooth", block: "start" });
});

document.querySelector("#downloadReport").addEventListener("click", () => {
  if (!currentResult) return;
  downloadText("csb-agm-doctor-preparation-report.txt", getReport());
});
document.querySelector("#copyReport").addEventListener("click", async () => {
  if (!currentResult) return;
  const text = getReport();
  try {
    await navigator.clipboard.writeText(text);
    document.querySelector("#copyReport").textContent = "Copied";
  } catch (error) {
    downloadText("csb-agm-doctor-preparation-report.txt", text);
    document.querySelector("#copyReport").textContent = "Downloaded instead";
  }
});
document.querySelector("#printReport").addEventListener("click", () => window.print());

// Local-storage consent. Turning it off deletes the saved copy in this browser.
saveLocally.addEventListener("change", () => {
  locallySaved = saveLocally.checked;
  if (locallySaved) {
    saveLocalData();
    document.querySelector("#dataMessage").textContent = "Local saving is enabled. This browser storage is not encrypted.";
  } else {
    try { localStorage.removeItem(STORAGE_KEY); } catch (_) { /* ignore */ }
    document.querySelector("#dataMessage").textContent = "Local saving is off; the saved copy in this browser was removed.";
  }
});

// Diary
const diaryDate = document.querySelector("#diaryDate");
diaryDate.value = localDateString();
const urgeRange = document.querySelector("#urgeRange");
urgeRange.addEventListener("input", () => {
  document.querySelector("#urgeOutput").textContent = `${urgeRange.value} / 10`;
});

diaryForm.addEventListener("submit", event => {
  event.preventDefault();
  if (!diaryForm.reportValidity()) return;
  const fd = new FormData(diaryForm);
  const entry = Object.fromEntries(fd.entries());
  entry.urge = Number(entry.urge);
  entry.minutesAffected = Number(entry.minutesAffected || 0);
  diaryEntries.push(entry);
  renderDiary();
  saveLocalData();
  document.querySelector("#diaryMessage").textContent = "Entry added to this session.";
  const dateValue = entry.date;
  diaryForm.reset();
  diaryDate.value = dateValue;
  urgeRange.value = "0";
  document.querySelector("#urgeOutput").textContent = "0 / 10";
});

document.querySelector("#clearDiary").addEventListener("click", () => {
  if (!window.confirm("Clear all diary entries from this session and local storage, if enabled?")) return;
  diaryEntries = [];
  renderDiary();
  saveLocalData();
});

document.querySelector("#exportData").addEventListener("click", exportAllData);
document.querySelector("#clearLocal").addEventListener("click", () => {
  if (!window.confirm("Delete locally saved assessment and diary data from this browser? This cannot be undone.")) return;
  clearLocalData();
});

renderDiary();
