import test from 'node:test';
import assert from 'node:assert/strict';
import { classifyAssessment } from '../model.js';

function base(overrides = {}) {
  return {
    duration: 'over12months',
    ratings: {
      control: 0,
      failedAttempts: 0,
      preoccupation: 0,
      neglect: 0,
      adverseConsequences: 0,
      lowSatisfaction: 0,
      impairment: 0,
      nonMoralDistress: 0
    },
    triggers: [],
    triggerLabels: [],
    pornographyUse: 'never',
    busyEffect: 'no',
    studyResponse: 'none',
    impactAreas: [],
    impactLevel: 'none',
    distressSource: 'notDistressed',
    moodSleepChange: 'no',
    medicationChange: 'no',
    injuryConcern: 'no',
    safetyConcern: 'no',
    ...overrides
  };
}

test('requires all eight reflection ratings', () => {
  const result = classifyAssessment({ ratings: {} });
  assert.equal(result.complete, false);
  assert.equal(result.missing.length, 8);
});

test('classifies few indicators as Level 1', () => {
  assert.equal(classifyAssessment(base()).level, 1);
});

test('classifies cue-linked pattern without control difficulty as Level 2', () => {
  const result = classifyAssessment(base({ triggers: ['Boredom'], triggerLabels: ['Boredom'] }));
  assert.equal(result.level, 2);
});

test('classifies control difficulty without meaningful impairment as Level 3', () => {
  const data = base({ ratings: { ...base().ratings, control: 2, failedAttempts: 2 } });
  assert.equal(classifyAssessment(data).level, 3);
});

test('classifies control difficulty with impact as Level 4', () => {
  const data = base({
    ratings: { ...base().ratings, control: 2, neglect: 2, impairment: 2 },
    impactAreas: ['Study or work'],
    impactLevel: 'moderate',
    distressSource: 'consequences'
  });
  assert.equal(classifyAssessment(data).level, 4);
});

test('classifies substantial impact plus multiple manifestations as Level 5', () => {
  const data = base({
    ratings: { ...base().ratings, control: 3, failedAttempts: 3, neglect: 3, adverseConsequences: 2, impairment: 3 },
    impactAreas: ['Study or work', 'Sleep'],
    impactLevel: 'major',
    distressSource: 'consequences'
  });
  assert.equal(classifyAssessment(data).level, 5);
});

test('moral-only distress without functional impact is not treated as non-moral distress', () => {
  const data = base({
    ratings: { ...base().ratings, nonMoralDistress: 3 },
    distressSource: 'moralOnly'
  });
  const result = classifyAssessment(data);
  assert.equal(result.distressNotOnlyMoral, false);
  assert.equal(result.moralDistressOnly, true);
});

test('mood and safety flags remain separate from the concern level', () => {
  const data = base({ moodSleepChange: 'yes', safetyConcern: 'yes' });
  const result = classifyAssessment(data);
  assert.equal(result.level, 1);
  assert.equal(result.riskFlags.length, 2);
});

test('frequency alone does not raise the concern band', () => {
  const data = base({ daysPerWeek: '7', episodesPerDay: '3', pornographyUse: 'always' });
  // Frequency is recorded as history only; it is not a severity or diagnostic marker.
  assert.equal(classifyAssessment(data).level, 1);
});
