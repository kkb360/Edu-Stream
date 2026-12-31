import assert from 'node:assert/strict';
import test from 'node:test';
import { HEALTH_DEMO_MODULES } from './healthDemoData.ts';
import {
  evaluateDemoChoice,
  filterHealthDemos,
  getNextHealthDemo,
  markDemoCompleted,
} from './healthDemoLogic.ts';

test('filterHealthDemos returns all items or narrows by category', () => {
  assert.equal(filterHealthDemos(HEALTH_DEMO_MODULES, 'all').length, 4);
  const triage = filterHealthDemos(HEALTH_DEMO_MODULES, 'triage');
  assert.equal(triage.length, 1);
  assert.equal(triage[0].id, 'clinic-triage-infant');
});

test('every health demo includes bilingual English and isiZulu text and one recommended choice', () => {
  for (const demo of HEALTH_DEMO_MODULES) {
    assert.ok(demo.title.en.trim().length > 0);
    assert.ok(demo.title.zu.trim().length > 0);
    assert.equal(demo.steps.length, 3);
    const recommended = demo.choices.filter((c) => c.isRecommended);
    assert.equal(recommended.length, 1, `Expected 1 recommended choice in ${demo.id}`);
  }
});

test('evaluateDemoChoice validates recommended vs non-recommended answers', () => {
  const demo = HEALTH_DEMO_MODULES[0];
  const right = evaluateDemoChoice(demo, 'pause-escalate');
  assert.equal(right.valid, true);
  assert.equal(right.isRecommended, true);
  assert.ok(right.feedbackEn.length > 10);
  assert.ok(right.feedbackZu.length > 10);

  const wrong = evaluateDemoChoice(demo, 'send-home');
  assert.equal(wrong.valid, true);
  assert.equal(wrong.isRecommended, false);

  const missing = evaluateDemoChoice(demo, 'non-existent');
  assert.equal(missing.valid, false);
});

test('markDemoCompleted deduplicates ids and getNextHealthDemo wraps cleanly', () => {
  const once = markDemoCompleted([], 'clinic-triage-infant');
  assert.deepEqual(once, ['clinic-triage-infant']);
  const twice = markDemoCompleted(once, 'clinic-triage-infant');
  assert.deepEqual(twice, ['clinic-triage-infant']);

  const last = HEALTH_DEMO_MODULES[HEALTH_DEMO_MODULES.length - 1];
  const wrapped = getNextHealthDemo(HEALTH_DEMO_MODULES, last.id);
  assert.equal(wrapped?.id, HEALTH_DEMO_MODULES[0].id);
});
