import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildMasterPrompt,
  computeVerificationSummary,
  filterGlossaryTerms,
  formatStoryboardTime,
  getActiveSceneForTime,
  validateGlossaryTermInput,
  validateVerificationInput,
} from './livingBridgeLogic';
import { BUILT_IN_GLOSSARY } from './livingBridgeData';

test('computeVerificationSummary flags missing checks and recommends pause', () => {
  const partial = computeVerificationSummary(['living_observation', 'context_fit'], false);
  assert.equal(partial.completedChecks, 2);
  assert.equal(partial.totalChecks, 4);
  assert.equal(partial.recommendsPause, true);
  assert.deepEqual(partial.missingCheckIds, ['language_nuance', 'mutual_stewardship']);
});

test('computeVerificationSummary allows ready state only when all 4 checks pass with no risk flag', () => {
  const ready = computeVerificationSummary(
    ['living_observation', 'context_fit', 'language_nuance', 'mutual_stewardship'],
    false
  );
  assert.equal(ready.completedChecks, 4);
  assert.equal(ready.recommendsPause, false);

  const risky = computeVerificationSummary(
    ['living_observation', 'context_fit', 'language_nuance', 'mutual_stewardship'],
    true
  );
  assert.equal(risky.recommendsPause, true);
});

test('validateVerificationInput blocks verify decision when checks are incomplete or risk is flagged', () => {
  const incompleteVerify = validateVerificationInput({
    scenarioTitle: 'Infant check',
    aiSignal: 'Monitor at home for 24 hours.',
    decision: 'verify',
    humanObservation: 'Observed fever and fatigue.',
    checkedIds: ['living_observation'],
    contextRiskFlag: false,
  });
  assert.equal(incompleteVerify.valid, false);

  const riskyVerify = validateVerificationInput({
    scenarioTitle: 'Infant check',
    aiSignal: 'Monitor at home for 24 hours.',
    decision: 'verify',
    humanObservation: 'Observed fever and fatigue.',
    checkedIds: [
      'living_observation',
      'context_fit',
      'language_nuance',
      'mutual_stewardship',
    ],
    contextRiskFlag: true,
  });
  assert.equal(riskyVerify.valid, false);

  const pauseAllowed = validateVerificationInput({
    scenarioTitle: 'Infant check',
    aiSignal: 'Monitor at home for 24 hours.',
    decision: 'pause_consult',
    humanObservation: 'Pausing to consult clinic nurse and elder.',
    checkedIds: ['living_observation'],
    contextRiskFlag: true,
  });
  assert.equal(pauseAllowed.valid, true);
});

test('filterGlossaryTerms matches across English, Sesotho/Sepedi, and isiZulu', () => {
  const byEnglish = filterGlossaryTerms(BUILT_IN_GLOSSARY, 'flesh', 'all');
  assert.equal(byEnglish.length, 1);
  assert.equal(byEnglish[0].id, 'term-living-flesh');

  const byZulu = filterGlossaryTerms(BUILT_IN_GLOSSARY, 'ephilayo', 'all');
  assert.equal(byZulu.length, 1);
  assert.equal(byZulu[0].zu, 'Inyama ephilayo');

  const byCategory = filterGlossaryTerms(BUILT_IN_GLOSSARY, '', 'Governance');
  assert.equal(byCategory.length, 2);
});

test('validateGlossaryTermInput enforces English, at least one SA language, and meaning', () => {
  assert.equal(
    validateGlossaryTermInput({
      en: 'Pause',
      st: '',
      zu: '',
      meaning: 'Wait before acting',
      aiMisses: '',
    }).valid,
    false
  );

  assert.equal(
    validateGlossaryTermInput({
      en: 'Listen first',
      st: 'Mamela pele',
      zu: '',
      meaning: 'Hear the family before replying.',
      aiMisses: 'Skips quiet cues',
    }).valid,
    true
  );
});

test('getActiveSceneForTime and formatStoryboardTime track the 3-act short cleanly', () => {
  assert.equal(getActiveSceneForTime(0).number, 1);
  assert.equal(getActiveSceneForTime(24).number, 1);
  assert.equal(getActiveSceneForTime(25).number, 2);
  assert.equal(getActiveSceneForTime(55).number, 3);
  assert.equal(getActiveSceneForTime(120).number, 3);
  assert.equal(formatStoryboardTime(0), '0:00');
  assert.equal(formatStoryboardTime(75), '1:15');
});

test('buildMasterPrompt reflects toggles accurately', () => {
  const prompt = buildMasterPrompt({
    includeEmbroidery: true,
    includeBotanicalFloor: true,
    crystalStance: 'listening_harmony',
    lightingMood: 'twilight_gold',
  });
  assert.ok(prompt.includes('Ndebele geometric embroidery'));
  assert.ok(prompt.includes('golden botanical filigree'));
  assert.ok(prompt.includes('listening wave rings'));
  assert.ok(prompt.includes('midnight-indigo twilight stage'));
});
