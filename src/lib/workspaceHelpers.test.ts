import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  buildPersonPayloadFromDraft,
  classifyWorkspaceHttpError,
  contactsToCsv,
  draftFromPerson,
  filterContactsByQuery,
  formatBirthday,
  formatPersonDisplayName,
  normalizeMeetSpaceIdentifier,
  WorkspaceAuthError,
  WorkspaceNotConfiguredError,
  WorkspacePermissionError,
} from './workspaceHelpers.ts';

describe('workspaceHelpers', () => {
  it('classifies HTTP 401 as WorkspaceAuthError', () => {
    const err = classifyWorkspaceHttpError(401, { error: { message: 'Invalid Credentials' } }, 'contacts');
    assert.ok(err instanceof WorkspaceAuthError);
  });

  it('classifies Chat HTTP 404 unconfigured app as WorkspaceNotConfiguredError with console URL', () => {
    const url = 'https://console.cloud.google.com/apis/api/chat.googleapis.com/hangouts-chat?project=demo';
    const err = classifyWorkspaceHttpError(
      404,
      { error: { message: 'Google Chat app not found. To create a Chat app, configure it.' } },
      'chat',
      url
    );
    assert.ok(err instanceof WorkspaceNotConfiguredError);
    assert.equal(err.configUrl, url);
  });

  it('classifies HTTP 403 as WorkspacePermissionError and appends Workspace guidance for Chat', () => {
    const err = classifyWorkspaceHttpError(
      403,
      { error: { message: 'The caller does not have permission' } },
      'chat'
    );
    assert.ok(err instanceof WorkspacePermissionError);
    assert.equal(err.isWorkspaceAccountIssue, true);
    assert.match(err.message, /Business or Enterprise Google Workspace/i);
  });

  it('normalizes Google Meet URLs, meeting codes, and resource names', () => {
    assert.equal(normalizeMeetSpaceIdentifier('spaces/abc123XYZ'), 'spaces/abc123XYZ');
    assert.equal(normalizeMeetSpaceIdentifier('https://meet.google.com/abc-defg-hij?authuser=0'), 'spaces/abc-defg-hij');
    assert.equal(normalizeMeetSpaceIdentifier('ABC-DEFG-HIJ'), 'spaces/abc-defg-hij');
    assert.equal(normalizeMeetSpaceIdentifier('   '), null);
    assert.equal(normalizeMeetSpaceIdentifier('bad!'), null);
  });

  it('formats contact display names, birthdays, and round-trips drafts', () => {
    const person = {
      resourceName: 'people/c1',
      names: [{ displayName: 'Thandi Nkosi', givenName: 'Thandi', familyName: 'Nkosi', metadata: { primary: true } }],
      emailAddresses: [{ value: 'thandi@clinic.org.za', metadata: { primary: true } }],
      phoneNumbers: [{ value: '+27 31 555 0100', metadata: { primary: true } }],
      organizations: [{ name: 'KZN Rural Health', title: 'Nurse' }],
      addresses: [{ formattedValue: 'Ulundi, KZN' }],
      biographies: [{ value: 'Triage lead' }],
    };
    assert.equal(formatPersonDisplayName(person), 'Thandi Nkosi');
    assert.equal(formatBirthday({ year: 1990, month: 5, day: 14 }), 'May 14 1990');
    const draft = draftFromPerson(person);
    const payload = buildPersonPayloadFromDraft(draft) as { names: { givenName: string }[]; emailAddresses: { value: string }[] };
    assert.equal(payload.names[0].givenName, 'Thandi');
    assert.equal(payload.emailAddresses[0].value, 'thandi@clinic.org.za');
  });

  it('exports contacts safely as CSV and filters by query', () => {
    const people = [
      {
        resourceName: 'people/c1',
        names: [{ displayName: 'Sipho, Dlamini' }],
        emailAddresses: [{ value: 'sipho@example.org' }],
        phoneNumbers: [{ value: '+27 82 111 2222' }],
        organizations: [{ name: 'Anima Mundi', title: 'Coordinator' }],
      },
      {
        resourceName: 'people/c2',
        names: [{ displayName: 'Zanele Mkhize' }],
        emailAddresses: [{ value: 'zanele@example.org' }],
      },
    ];
    const csv = contactsToCsv(people);
    assert.match(csv, /"Sipho, Dlamini"/);
    assert.equal(filterContactsByQuery(people, 'anima').length, 1);
    assert.equal(filterContactsByQuery(people, 'zanele').length, 1);
  });
});
