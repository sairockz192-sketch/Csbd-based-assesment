# CSB-AGM model specification — v0.1.0

## 1. Intended use

A self-reflection and clinician-preparation tool for people concerned about sexual behaviour. It is intended to structure a conversation, not to diagnose or predict CSBD.

## 2. Construct map

| App domain | Items / data | Clinical rationale |
|---|---|---|
| Control | Acting against intention; unsuccessful attempts to reduce | Explores impaired control and repeated unsuccessful efforts |
| Salience | Preoccupation | Explores sexual behaviour becoming a central focus |
| Neglect | Study, work, sleep, health, relationships and responsibilities | Explores neglect of important life areas |
| Continuation despite consequences | Continuing after negative consequences | Explores persistence despite harm |
| Diminished satisfaction | Repetition despite little or no satisfaction | Explores repetition not primarily driven by satisfaction |
| Functional impact | Self-rated impact and impact areas | Explores clinically important impairment |
| Distress | Distress due to loss of control/consequences versus moral disapproval | Helps avoid treating moral disapproval alone as disorder |
| Context | Triggers, pornography, frequency, episode length, urge duration, post-behaviour affect, study and busy-context questions | Helps formulate antecedents, reinforcement and functional patterns; these are not diagnostic criteria by themselves |
| Differential/safety | Mood/sleep change, medication/substance change, physical injury, consent/boundary/safety concern | Prompts appropriate clinical review; does not diagnose the alternative condition |

## 3. Reflection item response values

Each of the eight original prompts is scored:

- 0 — Never
- 1 — Occasionally
- 2 — Often
- 3 — Very often

A total of 0–24 is shown as a descriptive response total. No threshold is attached to this total and it is not used as a diagnostic score.

## 4. Decision rules

The implementation is in `classifyAssessment()` in `model.js`.

- `controlDifficulty` is present when either the control item or repeated-failed-attempts item is rated 2 or 3.
- A behavioural manifestation is counted when rated 2 or 3 in repeated unsuccessful attempts, preoccupation, neglect, continuation despite consequences, or little/no satisfaction.
- `meaningfulImpact` is present when the functional-impact item is rated 2 or 3, or when the user selects moderate/major impact and at least one impact area.
- `substantialImpact` is present when the user selects major impact, or rates functional impact very often and selects at least two impact areas.
- `distressNotOnlyMoral` is present only when the distress item is rated 2 or 3 and the selected source is consequences or mixed. Moral-only distress is kept separate.

Five concern bands are assigned:

1. **Level 5** when control difficulty + meaningful impact + substantial impact + at least two manifestations are all present.
2. **Level 4** when control difficulty + meaningful impact or non-moral distress + at least one manifestation are present.
3. **Level 3** when control difficulty is present, or at least two manifestations are present, or preoccupation and non-moral distress are both present.
4. **Level 2** when no higher rule is met but the person reports contextual triggers, urges decreasing when occupied, or regular/near-constant pornography involvement.
5. **Level 1** otherwise.

Mood/sleep, medication/substance, physical injury and safety flags are reported separately. They do not by themselves increase the CSBD concern band, because doing so could incorrectly imply CSBD when another clinical issue needs evaluation.

## 5. Why not use frequency as the score?

Masturbation frequency, pornography frequency and episode duration are descriptive/context variables. They are not used to assign a concern band or elevate it by themselves. This avoids pathologising high-frequency behaviour without impaired control and clinically relevant impact.

## 6. Relationship to ICD-11 and validated measures

The app asks about themes that appear in the ICD-11 description of CSBD: persistent impaired control, repeated unsuccessful efforts to reduce, preoccupation/neglect, continuation despite adverse consequences or little/no satisfaction, duration (often six months or more), and marked distress or significant impairment. Distress entirely related to moral judgement/disapproval is not sufficient. Only a clinician can evaluate the full requirements and differential diagnoses.

The CSBD-19 is a separately developed and studied instrument. Its item wording and scoring are not included in this project. The eight app prompts are not the CSBD-19 and should never be called a validated questionnaire.

## 7. Non-goals

- No diagnosis of CSBD or any other disorder.
- No probability estimate or prediction of progression.
- No treatment, medication or abstinence prescription.
- No judgement of whether masturbation is morally acceptable.
- No automated decision for employment, education, insurance, legal or other high-impact use.

## 8. Validation plan before clinical use

1. Expert content review: psychiatry, clinical psychology, sexual medicine, psychometrics, ethics and lived experience.
2. Cognitive interviews: verify that questions are understood consistently across age, gender, language, culture and relationship contexts.
3. Translation and cultural adaptation: use forward/back translation and cognitive debriefing; do not machine-translate and publish without review.
4. Usability and accessibility testing, including mobile screen-reader and keyboard operation.
5. Test–retest reliability and internal consistency only where statistically appropriate for the construct.
6. Criterion/convergent validity against clinician assessment and suitable validated tools, with a clearly defined sample and reference standard.
7. Evaluate calibration and subgroup performance before any use of risk categories; report uncertainty and limitations.
8. Prospective longitudinal study before claiming the model predicts future CSBD or worsening.
9. Privacy and governance review before collecting identifiable or server-side data.

## 9. Safety notes

A positive mood/sleep flag can indicate a possible episodic mood change and merits prompt clinical assessment. A safety/boundary concern warrants human help; immediate danger requires emergency services. Physical pain, bleeding or injury warrants medical evaluation. The app should not imply that an individual can manage these risks through a streak tracker.
