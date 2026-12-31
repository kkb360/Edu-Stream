import type {
  ContactDraft,
  ContactGroupResource,
  PersonResource,
} from '../types/workspace';
import {
  buildPersonPayloadFromDraft,
  buildUpdatePersonFieldMask,
  classifyWorkspaceHttpError,
} from './workspaceHelpers';

const PEOPLE_BASE = 'https://people.googleapis.com/v1';

const CONTACT_PERSON_FIELDS =
  'names,emailAddresses,phoneNumbers,addresses,organizations,birthdays,genders,photos,biographies';
const PROFILE_PERSON_FIELDS =
  'names,emailAddresses,phoneNumbers,addresses,birthdays,genders,organizations,photos';
const OTHER_CONTACT_FIELDS = 'names,emailAddresses,phoneNumbers,photos';
const DIRECTORY_PERSON_FIELDS =
  'names,emailAddresses,phoneNumbers,organizations,photos,addresses';

async function peopleRequest<T>(
  path: string,
  accessToken: string,
  init: RequestInit = {}
): Promise<T> {
  const headers: Record<string, string> = {
    Authorization: `Bearer ${accessToken}`,
    ...(init.headers as Record<string, string> | undefined),
  };
  if (init.body && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }

  const res = await fetch(`${PEOPLE_BASE}${path}`, {
    ...init,
    headers,
  });

  if (res.status === 204) {
    return {} as T;
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw classifyWorkspaceHttpError(res.status, data, 'contacts');
  }
  return data as T;
}

export async function fetchMyProfile(accessToken: string): Promise<PersonResource> {
  return peopleRequest<PersonResource>(
    `/people/me?personFields=${encodeURIComponent(PROFILE_PERSON_FIELDS)}`,
    accessToken
  );
}

export async function listMyContacts(
  accessToken: string,
  pageSize = 100
): Promise<PersonResource[]> {
  const data = await peopleRequest<{ connections?: PersonResource[] }>(
    `/people/me/connections?personFields=${encodeURIComponent(CONTACT_PERSON_FIELDS)}&pageSize=${pageSize}&sortOrder=FIRST_NAME_ASCENDING`,
    accessToken
  );
  return data.connections ?? [];
}

export async function searchMyContacts(
  accessToken: string,
  query: string
): Promise<PersonResource[]> {
  const data = await peopleRequest<{ results?: { person?: PersonResource }[] }>(
    `/people:searchContacts?query=${encodeURIComponent(query)}&readMask=${encodeURIComponent(CONTACT_PERSON_FIELDS)}&pageSize=30`,
    accessToken
  );
  return (data.results ?? [])
    .map((r) => r.person)
    .filter((p): p is PersonResource => Boolean(p));
}

export async function createContact(
  accessToken: string,
  draft: ContactDraft
): Promise<PersonResource> {
  const payload = buildPersonPayloadFromDraft(draft);
  return peopleRequest<PersonResource>(
    `/people:createContact?personFields=${encodeURIComponent(CONTACT_PERSON_FIELDS)}`,
    accessToken,
    {
      method: 'POST',
      body: JSON.stringify(payload),
    }
  );
}

export async function updateContact(
  accessToken: string,
  person: PersonResource,
  draft: ContactDraft
): Promise<PersonResource> {
  const payload = {
    etag: person.etag,
    ...buildPersonPayloadFromDraft(draft),
  };
  const updatePersonFields = buildUpdatePersonFieldMask(draft);
  return peopleRequest<PersonResource>(
    `/${person.resourceName}:updateContact?updatePersonFields=${encodeURIComponent(updatePersonFields)}&personFields=${encodeURIComponent(CONTACT_PERSON_FIELDS)}`,
    accessToken,
    {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }
  );
}

export async function deleteContact(
  accessToken: string,
  resourceName: string
): Promise<void> {
  await peopleRequest<Record<string, never>>(
    `/${resourceName}:deleteContact`,
    accessToken,
    { method: 'DELETE' }
  );
}

export async function listOtherContacts(
  accessToken: string,
  pageSize = 100
): Promise<PersonResource[]> {
  const data = await peopleRequest<{ otherContacts?: PersonResource[] }>(
    `/otherContacts?readMask=${encodeURIComponent(OTHER_CONTACT_FIELDS)}&pageSize=${pageSize}`,
    accessToken
  );
  return data.otherContacts ?? [];
}

export async function searchOtherContacts(
  accessToken: string,
  query: string
): Promise<PersonResource[]> {
  const data = await peopleRequest<{ results?: { person?: PersonResource }[] }>(
    `/otherContacts:search?query=${encodeURIComponent(query)}&readMask=${encodeURIComponent(OTHER_CONTACT_FIELDS)}&pageSize=30`,
    accessToken
  );
  return (data.results ?? [])
    .map((r) => r.person)
    .filter((p): p is PersonResource => Boolean(p));
}

export async function copyOtherContactToMyContacts(
  accessToken: string,
  resourceName: string
): Promise<PersonResource> {
  return peopleRequest<PersonResource>(
    `/${resourceName}:copyOtherContactToMyContacts`,
    accessToken,
    {
      method: 'POST',
      body: JSON.stringify({
        copyMask: 'names,emailAddresses,phoneNumbers',
        readMask: CONTACT_PERSON_FIELDS,
      }),
    }
  );
}

export async function listDirectoryPeople(
  accessToken: string,
  pageSize = 50
): Promise<PersonResource[]> {
  const data = await peopleRequest<{ people?: PersonResource[] }>(
    `/people:listDirectoryPeople?readMask=${encodeURIComponent(DIRECTORY_PERSON_FIELDS)}&sources=DIRECTORY_SOURCE_TYPE_DOMAIN_PROFILE&sources=DIRECTORY_SOURCE_TYPE_DOMAIN_CONTACT&pageSize=${pageSize}`,
    accessToken
  );
  return data.people ?? [];
}

export async function searchDirectoryPeople(
  accessToken: string,
  query: string
): Promise<PersonResource[]> {
  const data = await peopleRequest<{ people?: PersonResource[] }>(
    `/people:searchDirectoryPeople?query=${encodeURIComponent(query)}&readMask=${encodeURIComponent(DIRECTORY_PERSON_FIELDS)}&sources=DIRECTORY_SOURCE_TYPE_DOMAIN_PROFILE&sources=DIRECTORY_SOURCE_TYPE_DOMAIN_CONTACT&pageSize=30`,
    accessToken
  );
  return data.people ?? [];
}

export async function listContactGroups(
  accessToken: string
): Promise<ContactGroupResource[]> {
  const data = await peopleRequest<{ contactGroups?: ContactGroupResource[] }>(
    `/contactGroups?groupFields=name,groupType,memberCount&pageSize=100`,
    accessToken
  );
  return data.contactGroups ?? [];
}

export async function createContactGroup(
  accessToken: string,
  name: string
): Promise<ContactGroupResource> {
  return peopleRequest<ContactGroupResource>(`/contactGroups`, accessToken, {
    method: 'POST',
    body: JSON.stringify({
      contactGroup: { name: name.trim() },
      readGroupFields: 'name,groupType,memberCount',
    }),
  });
}

export async function updateContactGroup(
  accessToken: string,
  group: ContactGroupResource,
  newName: string
): Promise<ContactGroupResource> {
  return peopleRequest<ContactGroupResource>(`/${group.resourceName}`, accessToken, {
    method: 'PUT',
    body: JSON.stringify({
      contactGroup: { etag: group.etag, name: newName.trim() },
      readGroupFields: 'name,groupType,memberCount',
    }),
  });
}

export async function deleteContactGroup(
  accessToken: string,
  resourceName: string,
  deleteContacts = false
): Promise<void> {
  await peopleRequest<Record<string, never>>(
    `/${resourceName}?deleteContacts=${deleteContacts ? 'true' : 'false'}`,
    accessToken,
    { method: 'DELETE' }
  );
}

export async function modifyContactGroupMembers(
  accessToken: string,
  groupResourceName: string,
  addResourceNames: string[],
  removeResourceNames: string[]
): Promise<void> {
  await peopleRequest<Record<string, unknown>>(
    `/${groupResourceName}/members:modify`,
    accessToken,
    {
      method: 'POST',
      body: JSON.stringify({
        resourceNamesToAdd: addResourceNames,
        resourceNamesToRemove: removeResourceNames,
      }),
    }
  );
}
