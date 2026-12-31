import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  formatOverrideLogSummary,
  getProtocolCompletionCount,
  REQUIRED_STEP_ORDER,
  validateOverrideEntry,
} from './pauseProtocolLogic.ts';
import { PAUSE_PROTOCOL_STEPS, SEED_OVERRIDE_LOG } from './pauseProtocolData.ts';

describe('4-Step Pause Protocol logic', () => {
  it('defines the exact 4 ordered bilingual protocol steps', () => {
    assert.deepEqual(
      PAUSE_PROTOCOL_STEPS.map((s) => s.id),
      [
        'disclose_origin',
        'verify_living_body',
        'translate_without_erasure',
        'layered_human_authority',
      ]
    );
    for (const step of PAUSE_PROTOCOL_STEPS) {
      assert.ok(step.title.en.length > 3);
      assert.ok(step.title.zu.length > 3);
      assert.ok(step.prompt.en.length > 15);
      assert.ok(step.prompt.zu.length > 15);
    }
  });

  it('requires all 4 steps before confirming an AI signal, while permitting fast pause or override', () => {
    const confirmMissing = validateOverrideEntry({
      originType: 'wearable',
      originSourceLabel: 'Pulse watch',
      caseSummary: 'Heart rate spiked after walking uphill.',
      vernacularPhrase: '',
      languageUsed: 'en',
      authorityRole: 'clinician',
      decision: 'confirm_with_checks',
      overrideReason: 'Matches patient history.',
      completedSteps: ['disclose_origin', 'verify_living_body'],
    });
    assert.match(confirmMissing ?? '', /all 4/i);

    const fastOverride = validateOverrideEntry({
      originType: 'clinic_tablet',
      originSourceLabel: 'Intake tablet',
      caseSummary: 'Child looks lethargic despite green tablet score.',
      vernacularPhrase: 'Umntwana ukhathele kakhulu',
      languageUsed: 'zu',
      authorityRole: 'clinician',
      decision: 'clinician_override',
      overrideReason: 'Elevated immediately to senior nurse.',
      completedSteps: ['verify_living_body'],
    });
    assert.equal(fastOverride, null);
  });

  it('supports bilingual validation messages and completion counting', () => {
    const zuErr = validateOverrideEntry(
      {
        originType: 'cloud_ai',
        originSourceLabel: 'Cloud summary',
        caseSummary: 'Short',
        vernacularPhrase: '',
        languageUsed: 'zu',
        authorityRole: 'chw',
        decision: 'pause_escalate',
        overrideReason: 'Check clinic.',
        completedSteps: REQUIRED_STEP_ORDER,
      },
      'zu'
    );
    assert.match(zuErr ?? '', /izinhlamvu eziyi-8/i);
    assert.equal(getProtocolCompletionCount(REQUIRED_STEP_ORDER), 4);
  });

  it('formats a low-bandwidth plain-text clinic handoff summary', () => {
    const summary = formatOverrideLogSummary(SEED_OVERRIDE_LOG, 'en');
    assert.match(summary, /4-Step Pause Protocol/i);
    assert.match(summary, /clinician_override/i);
    assert.match(summary, /4\/4 steps/i);
  });
});
