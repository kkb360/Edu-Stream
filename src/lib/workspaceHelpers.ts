import type {
  ContactDraft,
  MeetSpace,
  PersonResource,
} from '../types/workspace';

export class WorkspaceAuthError extends Error {
  constructor(message = 'Your Google Workspace session expired. Please reconnect your Google account.') {
    super(message);
    this.name = 'WorkspaceAuthError';
  }
}

export class WorkspacePermissionError extends Error {
  readonly status = 403;
  readonly isWorkspaceAccountIssue: boolean;

  constructor(message: string, isWorkspaceAccountIssue = false) {
    super(message);
    this.name = 'WorkspacePermissionError';
    this.isWorkspaceAccountIssue = isWorkspaceAccountIssue;
  }
}

export class WorkspaceNotConfiguredError extends Error {
  readonly status = 404;
  readonly configUrl: string;

  constructor(message: string, configUrl: string) {
    super(message);
    this.name = 'WorkspaceNotConfiguredError';
    this.configUrl = configUrl;
  }
}

export function extractGoogleApiErrorMessage(body: unknown, fallback: string): string {
  if (typeof body === 'object' && body !== null && 'error' in body) {
    const errObj = (body as { error?: { message?: unknown } }).error;
    if (typeof errObj?.message === 'string' && errObj.message.trim()) {
      return errObj.message.trim();
    }
  }
  return fallback;
}

export function classifyWorkspaceHttpError(
  status: number,
  body: unknown,
  service: 'contacts' | 'chat' | 'meet',
  chatConfigUrl = ''
): Error {
  const rawMessage = extractGoogleApiErrorMessage(
    body,
    `Google ${service.toUpperCase()} API request failed (HTTP ${status}).`
  );
  const lower = rawMessage.toLowerCase();

  if (status === 401) {
    return new WorkspaceAuthError(
      'Your Google Workspace access token expired or was revoked. Please sign in again to refresh permissions.'
    );
  }

  if (
    service === 'chat' &&
    status === 404 &&
    (lower.includes('chat app not found') || lower.includes('hangouts-chat'))
  ) {
    return new WorkspaceNotConfiguredError(
      rawMessage ||
        'Google Chat app not found. To create a Chat app, turn on the Chat API and configure the app in the Google Cloud Console.',
      chatConfigUrl
    );
  }

  if (status === 403) {
    const isAdminOrOrg =
      lower.includes('admin') ||
      lower.includes('workspace') ||
      lower.includes('domain') ||
      lower.includes('organization') ||
      lower.includes('directory') ||
      lower.includes('insufficient authentication scopes') ||
      lower.includes('permission') ||
      lower.includes('not been used') ||
      lower.includes('disabled');

    const hint =
      service === 'chat'
        ? ' Google Chat API requires a Business or Enterprise Google Workspace account (consumer @gmail.com accounts are not supported), and admin operations require a Workspace admin role.'
        : service === 'contacts' && lower.includes('directory')
          ? ' Organization Directory access requires a Google Workspace work/school account.'
          : '';

    return new WorkspacePermissionError(`${rawMessage}${hint}`.trim(), isAdminOrOrg);
  }

  return new Error(rawMessage);
}

export function formatPersonDisplayName(person: PersonResource): string {
  const primaryName =
    person.names?.find((n) => n.metadata?.primary)?.displayName ||
    person.names?.[0]?.displayName;
  if (primaryName && primaryName.trim()) return primaryName.trim();

  const given = person.names?.[0]?.givenName?.trim() || '';
  const family = person.names?.[0]?.familyName?.trim() || '';
  const joined = `${given} ${family}`.trim();
  if (joined) return joined;

  const email = person.emailAddresses?.[0]?.value;
  if (email) return email;

  const phone = person.phoneNumbers?.[0]?.value;
  if (phone) return phone;

  return 'Unnamed Contact';
}

export function formatPersonPrimaryEmail(person: PersonResource): string {
  return (
    person.emailAddresses?.find((e) => e.metadata?.primary)?.value ||
    person.emailAddresses?.[0]?.value ||
    ''
  );
}

export function formatPersonPrimaryPhone(person: PersonResource): string {
  return (
    person.phoneNumbers?.find((p) => p.metadata?.primary)?.value ||
    person.phoneNumbers?.[0]?.value ||
    ''
  );
}

export function formatBirthday(
  date?: { year?: number; month?: number; day?: number },
  text?: string
): string {
  if (text && text.trim()) return text.trim();
  if (!date || (!date.month && !date.day)) return '';
  const monthNames = [
    'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
  ];
  const m = date.month && date.month >= 1 && date.month <= 12 ? monthNames[date.month - 1] : '';
  const d = date.day ? String(date.day) : '';
  const y = date.year ? String(date.year) : '';
  return [m, d, y].filter(Boolean).join(' ');
}

export function buildPersonPayloadFromDraft(draft: ContactDraft): Record<string, unknown> {
  const payload: Record<string, unknown> = {};
  const givenName = draft.givenName.trim();
  const familyName = draft.familyName.trim();
  if (givenName || familyName) {
    payload.names = [{ givenName, familyName }];
  }
  if (draft.email.trim()) {
    payload.emailAddresses = [{ value: draft.email.trim(), type: 'work' }];
  }
  if (draft.phone.trim()) {
    payload.phoneNumbers = [{ value: draft.phone.trim(), type: 'mobile' }];
  }
  if (draft.organization.trim() || draft.jobTitle.trim()) {
    payload.organizations = [
      {
        name: draft.organization.trim() || undefined,
        title: draft.jobTitle.trim() || undefined,
      },
    ];
  }
  if (draft.address.trim()) {
    payload.addresses = [{ formattedValue: draft.address.trim(), type: 'work' }];
  }
  if (draft.notes.trim()) {
    payload.biographies = [{ value: draft.notes.trim(), contentType: 'TEXT_PLAIN' }];
  }
  return payload;
}

export function buildUpdatePersonFieldMask(draft: ContactDraft): string {
  const fields = [
    'names',
    'emailAddresses',
    'phoneNumbers',
    'organizations',
    'addresses',
    'biographies',
  ];
  // Always include fields present or cleared in the form so edits apply cleanly
  void draft;
  return fields.join(',');
}

export function draftFromPerson(person: PersonResource): ContactDraft {
  const primaryName = person.names?.[0];
  const primaryOrg = person.organizations?.[0];
  return {
    givenName: primaryName?.givenName || '',
    familyName: primaryName?.familyName || '',
    email: formatPersonPrimaryEmail(person),
    phone: formatPersonPrimaryPhone(person),
    organization: primaryOrg?.name || '',
    jobTitle: primaryOrg?.title || '',
    address: person.addresses?.[0]?.formattedValue || '',
    notes: person.biographies?.[0]?.value || '',
  };
}

function escapeCsvCell(value: string): string {
  const safe = value.replace(/"/g, '""');
  return /[",\n\r]/.test(safe) ? `"${safe}"` : safe;
}

export function contactsToCsv(people: PersonResource[]): string {
  const header = ['Name', 'Email', 'Phone', 'Organization', 'Title', 'Address'];
  const rows = people.map((p) => {
    const org = p.organizations?.[0];
    return [
      formatPersonDisplayName(p),
      formatPersonPrimaryEmail(p),
      formatPersonPrimaryPhone(p),
      org?.name || '',
      org?.title || '',
      p.addresses?.[0]?.formattedValue || '',
    ]
      .map(escapeCsvCell)
      .join(',');
  });
  return [header.join(','), ...rows].join('\n');
}

/**
 * Normalizes a Google Meet resource name, meeting code (abc-defg-hij), or full meet.google.com URL
 * into a Meet API v2 `spaces/{identifier}` path.
 */
export function normalizeMeetSpaceIdentifier(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;

  if (/^spaces\/[a-zA-Z0-9_-]+$/.test(trimmed)) {
    return trimmed;
  }

  const urlMatch = trimmed.match(/meet\.google\.com\/([a-z]{3}-[a-z]{4}-[a-z]{3})/i);
  if (urlMatch) {
    return `spaces/${urlMatch[1].toLowerCase()}`;
  }

  if (/^[a-z]{3}-[a-z]{4}-[a-z]{3}$/i.test(trimmed)) {
    return `spaces/${trimmed.toLowerCase()}`;
  }

  if (/^[a-zA-Z0-9_-]{6,64}$/.test(trimmed)) {
    return `spaces/${trimmed}`;
  }

  return null;
}

export function formatMeetAccessLabel(space?: MeetSpace | null): string {
  const access = space?.config?.accessType;
  switch (access) {
    case 'OPEN':
      return 'Open (anyone with link)';
    case 'TRUSTED':
      return 'Trusted (org & invited)';
    case 'RESTRICTED':
      return 'Restricted (invited only)';
    default:
      return 'Default Google Meet policy';
  }
}

export function formatShortTimestamp(iso?: string): string {
  if (!iso) return '';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString([], {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function filterContactsByQuery(
  people: PersonResource[],
  query: string
): PersonResource[] {
  const q = query.trim().toLowerCase();
  if (!q) return people;
  return people.filter((p) => {
    const haystack = [
      formatPersonDisplayName(p),
      ...(p.emailAddresses?.map((e) => e.value) ?? []),
      ...(p.phoneNumbers?.map((ph) => ph.value) ?? []),
      ...(p.organizations?.map((o) => `${o.name ?? ''} ${o.title ?? ''}`) ?? []),
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(q);
  });
}
