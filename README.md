# CSB-AGM — Sexual Behaviour Self-Assessment & Clinical Preparation

A small, static, local-first web app for people who are concerned about masturbation, pornography use, loss of control, or interference with daily life.

**Important:** This is an educational prototype. It does not diagnose Compulsive Sexual Behaviour Disorder (CSBD), predict future illness, or replace assessment by a qualified clinician. Its five levels are present-concern / next-step bands, not stages of a disease.

## Features

- Eight author-written reflection items covering control, failed attempts to reduce, preoccupation, neglect, continuation despite consequences, diminished satisfaction, functional impact and distress.
- Context questions based on the interview in this conversation: triggers (boredom, arousal, stress, loneliness, bedtime habit), pornography frequency, episode duration, post-behaviour feelings, personal goal, study response, effect of being occupied, difficulty abstaining and urge duration.
- Five transparent concern bands with explanations and suggested next steps.
- Separate flags for possible mood/sleep episodes, medication or substance changes, physical injury and safety/boundary concerns.
- Daily diary for urges, behaviour, minutes affected, triggers and helpful responses.
- Doctor-preparation report as TXT, copy-to-clipboard and print.
- Optional local saving. No backend, account, analytics, advertising or third-party script.
- Automated unit tests for the decision rules.

## Run locally

The app uses JavaScript modules, so open it through a local web server rather than double-clicking `index.html`.

```bash
# From the project directory
python3 -m http.server 8000
```

Open `http://localhost:8000` in your browser.

To run the model tests (Node.js 18+ recommended):

```bash
npm test
```

## Publish with GitHub Pages

### Simple deployment

1. Create a new GitHub repository, for example `csbd-self-assessment`.
2. Upload the project files and folders from this repository to the **root** of your repository. Do not upload the ZIP file as the only item.
3. Open **Settings → Pages**.
4. Under **Build and deployment**, select **Deploy from a branch**.
5. Select branch `main` and folder `/ (root)`, then Save.
6. Wait for the Pages deployment to complete. GitHub will show the public URL in Settings → Pages.

### GitHub Actions deployment

A workflow is included at `.github/workflows/pages.yml`. To use it:

1. Open **Settings → Pages**.
2. Set the source to **GitHub Actions**.
3. Push the files to the `main` branch. The workflow will publish the static site.

## How the five-level model works

The app does **not** turn a simple total score into a diagnosis. It evaluates combinations of reported control difficulty, behavioural manifestations and functional impact:

| Level | Current-concern description | General next step |
|---|---|---|
| 1 | Low current concern | Maintain a balanced view; monitor only if the pattern changes |
| 2 | Cue-linked pattern | Modify cues/routines and track the pattern |
| 3 | Emerging control difficulty | Consider a structured behaviour-change plan; seek help if persistent |
| 4 | Meaningful functional impact | Arrange a professional assessment |
| 5 | High concern / prompt assessment | Arrange a timely professional assessment |

The decision rules are in `model.js` and are deliberately visible. Read `MODEL_SPEC.md` before adapting them.

The eight-item sum (0–24) is displayed only as a descriptive response total. It is **not** used as a validated cut-off. Masturbation frequency and pornography use are recorded as context but do not affect the five-level classification by themselves.

## Privacy

- By default, data exists only in the current browser session.
- If the user explicitly enables **Save locally on this device**, the app stores the assessment and diary in browser `localStorage` under `csb-agm-v1-local-data`.
- Browser local storage is not encrypted by this app. Anyone with access to the same browser profile may be able to view it.
- The user can export a JSON backup or clear locally saved data in the **About the model** section.
- The TXT clinician report and JSON export may contain sensitive sexual-health information. Users should store and share them deliberately.
- Hosting on GitHub Pages makes the app's code public; it does not send questionnaire answers to GitHub. The app itself has no network submission code.

## Clinical and scientific limitations

1. The questions are original, author-written reflection prompts. They are not a validated scale and must not be represented as one.
2. The concern bands are transparent prototype heuristics. They have no established sensitivity, specificity, predictive value, reliability or validated thresholds.
3. The app asks about ICD-11-relevant areas but cannot assess the full clinical picture, exclusions, cultural context, differential diagnosis or clinician-observed impairment.
4. Distress arising entirely from moral judgement or disapproval is not sufficient for an ICD-11 CSBD diagnosis. High sexual interest or frequent masturbation without impaired control and clinically significant impairment/distress should not be labelled a disorder.
5. Possible mania/hypomania, medication/substance effects, anxiety/depression, ADHD, OCD, paraphilic disorders and other relevant conditions require clinician-led assessment when indicated.
6. The app does not provide treatment instructions or medication recommendations.

Before any clinical or research use, obtain review from psychiatrists, clinical psychologists, sexual-medicine clinicians, people with lived experience and an ethics/privacy specialist. Then conduct usability testing, translation/cultural adaptation, test–retest and internal-consistency studies where appropriate, and validation against independent clinician assessment in a defined population. Do not market it as a predictive model until prospective validation supports that claim.

## Suggested research reading

- Bőthe et al. (2020), *The development of the Compulsive Sexual Behavior Disorder Scale (CSBD-19): An ICD-11 based screening measure across three languages*. [PubMed](https://pubmed.ncbi.nlm.nih.gov/32609629/) · [Full text](https://pmc.ncbi.nlm.nih.gov/articles/PMC8939427/)
- Kraus et al. (2018), *Compulsive sexual behaviour disorder in the ICD-11*. [Full text](https://pmc.ncbi.nlm.nih.gov/articles/5775124/)
- 2026 scoping review of CSBD-19 validation evidence. [PubMed](https://pubmed.ncbi.nlm.nih.gov/41669818/)

The CSBD-19 is a separate validated screening measure. This project does not reproduce its items or scoring. A 2026 review reports broad validation evidence while also noting the need for further criterion-validity work in clinical populations; therefore this prototype should not claim equivalence to CSBD-19 or use its threshold.

## Project structure

```text
csbd-assessment-model/
├── index.html                 # App interface and questionnaire
├── styles.css                 # Responsive styling
├── app.js                     # Form handling, diary, reports and privacy controls
├── model.js                   # Transparent rule-based classification
├── MODEL_SPEC.md              # Scoring logic, safeguards and validation plan
├── package.json               # Test script
├── tests/
│   └── model.test.mjs         # Unit tests for decision rules
└── .github/workflows/
    └── pages.yml              # Optional GitHub Pages deployment
```

## License

MIT. See `LICENSE`.
