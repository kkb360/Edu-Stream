import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Building2,
  Download,
  FolderPlus,
  Loader2,
  Mail,
  MapPin,
  Pencil,
  Phone,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  UserCheck,
  UserPlus,
  Users,
  X,
  AlertCircle,
  Cake,
} from 'lucide-react';
import type {
  ContactDraft,
  ContactGroupResource,
  PersonResource,
  WorkspaceConfirmAction,
} from '../../types/workspace';
import {
  copyOtherContactToMyContacts,
  createContact,
  createContactGroup,
  deleteContact,
  deleteContactGroup,
  fetchMyProfile,
  listContactGroups,
  listDirectoryPeople,
  listMyContacts,
  listOtherContacts,
  modifyContactGroupMembers,
  searchDirectoryPeople,
  searchMyContacts,
  searchOtherContacts,
  updateContact,
  updateContactGroup,
} from '../../lib/googlePeopleApi';
import {
  contactsToCsv,
  draftFromPerson,
  filterContactsByQuery,
  formatBirthday,
  formatPersonDisplayName,
  formatPersonPrimaryEmail,
  formatPersonPrimaryPhone,
  WorkspaceAuthError,
} from '../../lib/workspaceHelpers';
import { useAppLanguage } from '../../lib/i18n';

interface ContactsPanelProps {
  accessToken: string;
  onTokenExpired: (message: string) => void;
  onRequestConfirm: (action: WorkspaceConfirmAction) => void;
  onToast: (message: string, tone?: 'success' | 'error') => void;
}

type ContactsView = 'contacts' | 'other' | 'directory' | 'groups' | 'profile';

const EMPTY_DRAFT: ContactDraft = {
  givenName: '',
  familyName: '',
  email: '',
  phone: '',
  organization: '',
  jobTitle: '',
  address: '',
  notes: '',
};

export const ContactsPanel: React.FC<ContactsPanelProps> = ({
  accessToken,
  onTokenExpired,
  onRequestConfirm,
  onToast,
}) => {
  const { lang } = useAppLanguage();
  const [view, setView] = useState<ContactsView>('contacts');
  const [query, setQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [contacts, setContacts] = useState<PersonResource[]>([]);
  const [otherContacts, setOtherContacts] = useState<PersonResource[]>([]);
  const [directoryPeople, setDirectoryPeople] = useState<PersonResource[]>([]);
  const [groups, setGroups] = useState<ContactGroupResource[]>([]);
  const [profile, setProfile] = useState<PersonResource | null>(null);
  const [selectedPerson, setSelectedPerson] = useState<PersonResource | null>(null);

  // Create / Edit Contact form state
  const [showForm, setShowForm] = useState(false);
  const [editingPerson, setEditingPerson] = useState<PersonResource | null>(null);
  const [draft, setDraft] = useState<ContactDraft>(EMPTY_DRAFT);

  // Contact Group state
  const [newGroupName, setNewGroupName] = useState('');
  const [renamingGroup, setRenamingGroup] = useState<ContactGroupResource | null>(null);
  const [renameValue, setRenameValue] = useState('');
  const [selectedGroupForMember, setSelectedGroupForMember] = useState('');

  const handleApiError = useCallback(
    (err: unknown, fallback: string) => {
      if (err instanceof WorkspaceAuthError) {
        onTokenExpired(err.message);
        return;
      }
      setError(err instanceof Error ? err.message : fallback);
    },
    [onTokenExpired]
  );

  const loadView = useCallback(
    async (targetView: ContactsView) => {
      setIsLoading(true);
      setError(null);
      try {
        if (targetView === 'contacts') {
          const [list, groupList] = await Promise.all([
            listMyContacts(accessToken),
            listContactGroups(accessToken).catch(() => []),
          ]);
          setContacts(list);
          setGroups(groupList);
          setSelectedPerson((prev) =>
            prev ? list.find((p) => p.resourceName === prev.resourceName) ?? list[0] ?? null : list[0] ?? null
          );
        } else if (targetView === 'other') {
          const list = await listOtherContacts(accessToken);
          setOtherContacts(list);
          setSelectedPerson(list[0] ?? null);
        } else if (targetView === 'directory') {
          const list = await listDirectoryPeople(accessToken);
          setDirectoryPeople(list);
          setSelectedPerson(list[0] ?? null);
        } else if (targetView === 'groups') {
          const groupList = await listContactGroups(accessToken);
          setGroups(groupList);
        } else if (targetView === 'profile') {
          const me = await fetchMyProfile(accessToken);
          setProfile(me);
        }
      } catch (err) {
        handleApiError(err, 'Could not load Google Contacts data.');
      } finally {
        setIsLoading(false);
      }
    },
    [accessToken, handleApiError]
  );

  useEffect(() => {
    void loadView(view);
  }, [view, loadView]);

  const handleServerSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) {
      await loadView(view);
      return;
    }
    setIsLoading(true);
    setError(null);
    try {
      if (view === 'contacts') {
        const res = await searchMyContacts(accessToken, trimmed);
        setContacts(res);
        setSelectedPerson(res[0] ?? null);
      } else if (view === 'other') {
        const res = await searchOtherContacts(accessToken, trimmed);
        setOtherContacts(res);
        setSelectedPerson(res[0] ?? null);
      } else if (view === 'directory') {
        const res = await searchDirectoryPeople(accessToken, trimmed);
        setDirectoryPeople(res);
        setSelectedPerson(res[0] ?? null);
      }
    } catch (err) {
      handleApiError(err, 'Search failed.');
    } finally {
      setIsLoading(false);
    }
  };

  const activeList = useMemo(() => {
    const raw =
      view === 'contacts'
        ? contacts
        : view === 'other'
          ? otherContacts
          : directoryPeople;
    return filterContactsByQuery(raw, query);
  }, [view, contacts, otherContacts, directoryPeople, query]);

  const openCreateForm = () => {
    setEditingPerson(null);
    setDraft(EMPTY_DRAFT);
    setShowForm(true);
  };

  const openEditForm = (person: PersonResource) => {
    setEditingPerson(person);
    setDraft(draftFromPerson(person));
    setShowForm(true);
  };

  const handleExportCsv = () => {
    const csv = contactsToCsv(contacts);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'wachawi-google-contacts.csv';
    link.click();
    URL.revokeObjectURL(url);
    onToast(
      lang === 'zu'
        ? `Kuthunyelwe oxhumana nabo abayi-${contacts.length} nge-CSV.`
        : `Exported ${contacts.length} contact(s) to CSV.`
    );
  };

  const submitContactForm = (e: React.FormEvent) => {
    e.preventDefault();
    const displayName = `${draft.givenName} ${draft.familyName}`.trim() || draft.email.trim();
    if (!displayName && !draft.phone.trim()) {
      onToast(
        lang === 'zu'
          ? 'Faka okungenani igama, i-imeyili, noma inombolo yocingo.'
          : 'Enter at least a name, email, or phone number.',
        'error'
      );
      return;
    }

    if (editingPerson) {
      const target = editingPerson;
      onRequestConfirm({
        id: `update-contact-${target.resourceName}`,
        service: 'contacts',
        title: lang === 'zu' ? 'Buyekeza Oxhumana Naye' : 'Update Google Contact',
        description:
          lang === 'zu'
            ? 'Lokhu kuzobuyekeza imininingwane ku-Google Contacts yakho.'
            : 'This will update the contact record directly in your Google Contacts.',
        details: [
          { label: 'Name', value: displayName || '(cleared)' },
          { label: 'Email', value: draft.email || '—' },
          { label: 'Phone', value: draft.phone || '—' },
          { label: 'Organization', value: draft.organization || '—' },
        ],
        confirmLabel: lang === 'zu' ? 'Buyekeza' : 'Save Changes',
        execute: async () => {
          const updated = await updateContact(accessToken, target, draft);
          setContacts((prev) =>
            prev.map((p) => (p.resourceName === updated.resourceName ? updated : p))
          );
          setSelectedPerson(updated);
          setShowForm(false);
          setEditingPerson(null);
          onToast(`Updated "${formatPersonDisplayName(updated)}".`);
        },
      });
    } else {
      onRequestConfirm({
        id: `create-contact-${Date.now()}`,
        service: 'contacts',
        title: lang === 'zu' ? 'Engeza Oxhumana Naye Omusha' : 'Create Google Contact',
        description:
          lang === 'zu'
            ? 'Lokhu kuzokwenza umuntu omusha ku-Google Contacts yakho.'
            : 'This will create a new contact in your Google Contacts.',
        details: [
          { label: 'Name', value: displayName || '—' },
          { label: 'Email', value: draft.email || '—' },
          { label: 'Phone', value: draft.phone || '—' },
          { label: 'Organization', value: draft.organization || '—' },
        ],
        confirmLabel: lang === 'zu' ? 'Engeza' : 'Create Contact',
        execute: async () => {
          const created = await createContact(accessToken, draft);
          setContacts((prev) => [created, ...prev]);
          setSelectedPerson(created);
          setShowForm(false);
          setDraft(EMPTY_DRAFT);
          onToast(`Added "${formatPersonDisplayName(created)}" to Google Contacts.`);
        },
      });
    }
  };

  const requestDeleteContact = (person: PersonResource) => {
    const label = formatPersonDisplayName(person);
    onRequestConfirm({
      id: `delete-contact-${person.resourceName}`,
      service: 'contacts',
      title: lang === 'zu' ? 'Susa Oxhumana Naye' : 'Delete Google Contact',
      description:
        lang === 'zu'
          ? 'Lo muntu uzosuswa unomphela ku-Google Contacts yakho.'
          : 'This will permanently delete this contact from your Google Contacts.',
      details: [
        { label: 'Contact', value: label },
        { label: 'Email', value: formatPersonPrimaryEmail(person) || '—' },
      ],
      warning:
        lang === 'zu'
          ? 'Lesi senzo asikwazi ukubuyiselwa emuva.'
          : 'This action cannot be undone from WACHAWI.',
      confirmLabel: lang === 'zu' ? 'Susa Unomphela' : 'Delete Contact',
      destructive: true,
      execute: async () => {
        await deleteContact(accessToken, person.resourceName);
        setContacts((prev) => prev.filter((p) => p.resourceName !== person.resourceName));
        setSelectedPerson((prev) => (prev?.resourceName === person.resourceName ? null : prev));
        onToast(`Deleted "${label}".`);
      },
    });
  };

  const requestCopyOtherContact = (person: PersonResource) => {
    const label = formatPersonDisplayName(person);
    onRequestConfirm({
      id: `copy-other-${person.resourceName}`,
      service: 'contacts',
      title: lang === 'zu' ? 'Kopisha ku-My Contacts' : 'Save to My Contacts',
      description:
        lang === 'zu'
          ? 'Lokhu kuzokwenza ikhophi ku-My Contacts yakho.'
          : 'Copies this entry from Other Contacts into your main Google Contacts.',
      details: [
        { label: 'Person', value: label },
        { label: 'Email', value: formatPersonPrimaryEmail(person) || '—' },
      ],
      confirmLabel: lang === 'zu' ? 'Kopisha' : 'Copy Contact',
      execute: async () => {
        const copied = await copyOtherContactToMyContacts(accessToken, person.resourceName);
        setContacts((prev) => [copied, ...prev]);
        onToast(`Saved "${formatPersonDisplayName(copied)}" to My Contacts.`);
      },
    });
  };

  const requestAddToGroup = (person: PersonResource, groupResourceName: string) => {
    const group = groups.find((g) => g.resourceName === groupResourceName);
    if (!group) return;
    onRequestConfirm({
      id: `add-member-${groupResourceName}-${person.resourceName}`,
      service: 'contacts',
      title: lang === 'zu' ? 'Engeza Eqenjini' : 'Add Contact to Group',
      description: `Add "${formatPersonDisplayName(person)}" to "${group.formattedName || group.name}".`,
      details: [
        { label: 'Contact', value: formatPersonDisplayName(person) },
        { label: 'Group', value: group.formattedName || group.name || group.resourceName },
      ],
      confirmLabel: lang === 'zu' ? 'Engeza' : 'Add to Group',
      execute: async () => {
        await modifyContactGroupMembers(accessToken, groupResourceName, [person.resourceName], []);
        const updatedGroups = await listContactGroups(accessToken);
        setGroups(updatedGroups);
        setSelectedGroupForMember('');
        onToast(`Added "${formatPersonDisplayName(person)}" to ${group.formattedName || group.name}.`);
      },
    });
  };

  const requestCreateGroup = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newGroupName.trim();
    if (!trimmed) return;
    onRequestConfirm({
      id: `create-group-${Date.now()}`,
      service: 'contacts',
      title: lang === 'zu' ? 'Dala Iqembu Loxhumana Nabo' : 'Create Contact Group',
      description: 'Creates a new label/group in your Google Contacts.',
      details: [{ label: 'Group Name', value: trimmed }],
      confirmLabel: lang === 'zu' ? 'Dala' : 'Create Group',
      execute: async () => {
        const created = await createContactGroup(accessToken, trimmed);
        setGroups((prev) => [created, ...prev]);
        setNewGroupName('');
        onToast(`Created group "${created.name || trimmed}".`);
      },
    });
  };

  const requestRenameGroup = (e: React.FormEvent) => {
    e.preventDefault();
    if (!renamingGroup || !renameValue.trim()) return;
    const target = renamingGroup;
    const nextName = renameValue.trim();
    onRequestConfirm({
      id: `rename-group-${target.resourceName}`,
      service: 'contacts',
      title: 'Rename Contact Group',
      description: 'Renames this contact label in Google Contacts.',
      details: [
        { label: 'Current Name', value: target.formattedName || target.name || '' },
        { label: 'New Name', value: nextName },
      ],
      confirmLabel: 'Rename Group',
      execute: async () => {
        const updated = await updateContactGroup(accessToken, target, nextName);
        setGroups((prev) =>
          prev.map((g) => (g.resourceName === updated.resourceName ? updated : g))
        );
        setRenamingGroup(null);
        setRenameValue('');
        onToast(`Renamed group to "${updated.name || nextName}".`);
      },
    });
  };

  const requestDeleteGroup = (group: ContactGroupResource) => {
    onRequestConfirm({
      id: `delete-group-${group.resourceName}`,
      service: 'contacts',
      title: 'Delete Contact Group',
      description: 'Deletes the group label only (contacts inside it are kept).',
      details: [{ label: 'Group', value: group.formattedName || group.name || group.resourceName }],
      confirmLabel: 'Delete Group',
      destructive: true,
      execute: async () => {
        await deleteContactGroup(accessToken, group.resourceName, false);
        setGroups((prev) => prev.filter((g) => g.resourceName !== group.resourceName));
        onToast(`Deleted group "${group.formattedName || group.name}".`);
      },
    });
  };

  const subTabs: { id: ContactsView; en: string; zu: string }[] = [
    { id: 'contacts', en: 'My Contacts', zu: 'Oxhumana Nami' },
    { id: 'other', en: 'Other Contacts', zu: 'Abanye' },
    { id: 'directory', en: 'Org Directory', zu: 'Uhla Lwenhlangano' },
    { id: 'groups', en: 'Groups', zu: 'Amaqembu' },
    { id: 'profile', en: 'My Profile', zu: 'Iphrofayela Yami' },
  ];

  const userGroups = groups.filter((g) => g.groupType === 'USER_CONTACT_GROUP');

  return (
    <div className="space-y-4">
      {/* Sub-navigation & primary actions */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {subTabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setView(tab.id);
                setError(null);
              }}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                view === tab.id
                  ? 'bg-[#5EDCE6]/18 text-[#5EDCE6] border border-[#5EDCE6]/40'
                  : 'bg-[#14100C] text-stone-400 hover:text-white border border-white/10'
              }`}
            >
              {tab[lang]}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {view === 'contacts' && contacts.length > 0 && (
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-stone-200 bg-[#14100C] border border-white/15 hover:border-[#D6A964]/50 rounded-md cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>CSV</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => void loadView(view)}
            disabled={isLoading}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-stone-200 bg-[#14100C] border border-white/15 hover:border-[#5EDCE6]/50 rounded-md cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            <span>{lang === 'zu' ? 'Vuselela' : 'Refresh'}</span>
          </button>
          {view === 'contacts' && (
            <button
              type="button"
              onClick={openCreateForm}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-[#0C0907] bg-[#D6A964] hover:brightness-110 rounded-md cursor-pointer"
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>{lang === 'zu' ? 'Engeza' : 'New Contact'}</span>
            </button>
          )}
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-lg bg-[#E0527A]/12 border border-[#E0527A]/40 px-4 py-3 text-xs text-pink-100 flex items-start gap-2.5"
        >
          <AlertCircle className="w-4 h-4 text-[#FF88AA] shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p>{error}</p>
            <button
              type="button"
              onClick={() => void loadView(view)}
              className="text-[#5EDCE6] hover:underline font-semibold cursor-pointer"
            >
              {lang === 'zu' ? 'Zama futhi' : 'Retry'}
            </button>
          </div>
        </div>
      )}

      {/* Search bar for people lists */}
      {(view === 'contacts' || view === 'other' || view === 'directory') && (
        <form onSubmit={(e) => void handleServerSearch(e)} className="flex gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-stone-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                lang === 'zu'
                  ? 'Sesha ngegama, i-imeyili, noma inhlangano...'
                  : 'Search by name, email, phone, or organization...'
              }
              className="w-full pl-9 pr-3 py-2 text-sm bg-[#14100C] border border-white/15 rounded-lg text-[#F4EFE6] placeholder:text-stone-500 focus:outline-none focus:border-[#5EDCE6]/60"
            />
          </div>
          <button
            type="submit"
            disabled={isLoading}
            className="px-4 py-2 text-xs font-semibold bg-[#1E1813] border border-[#D6A964]/35 text-[#F2D196] hover:bg-[#D6A964]/15 rounded-lg cursor-pointer shrink-0"
          >
            {lang === 'zu' ? 'Sesha' : 'Search'}
          </button>
        </form>
      )}

      {/* People list + detail split view */}
      {(view === 'contacts' || view === 'other' || view === 'directory') && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          <div className="lg:col-span-5 rounded-xl bg-[#14100C] border border-white/10 overflow-hidden">
            <div className="px-4 py-3 border-b border-white/10 flex items-center justify-between text-xs text-stone-400">
              <span>
                {activeList.length}{' '}
                {lang === 'zu' ? 'oxhumana nabo' : activeList.length === 1 ? 'person' : 'people'}
              </span>
              {view === 'directory' && (
                <span className="text-[11px] text-[#D6A964]">Workspace Directory</span>
              )}
            </div>

            {isLoading ? (
              <div className="p-8 flex items-center justify-center gap-2 text-xs text-stone-400">
                <Loader2 className="w-4 h-4 animate-spin text-[#5EDCE6]" />
                <span>{lang === 'zu' ? 'Iyalayisha...' : 'Loading from Google...'}</span>
              </div>
            ) : activeList.length === 0 ? (
              <div className="p-8 text-center space-y-2">
                <Users className="w-7 h-7 text-stone-600 mx-auto" />
                <p className="text-sm font-medium text-stone-300">
                  {lang === 'zu' ? 'Abekho oxhumana nabo abatholiwe' : 'No contacts found'}
                </p>
                <p className="text-xs text-stone-500">
                  {view === 'contacts'
                    ? 'Create a contact or adjust your search query.'
                    : view === 'directory'
                      ? 'Directory results appear for Google Workspace organization accounts.'
                      : 'No auto-saved Other Contacts match your query.'}
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-white/8 max-h-[520px] overflow-y-auto">
                {activeList.map((person) => {
                  const name = formatPersonDisplayName(person);
                  const email = formatPersonPrimaryEmail(person);
                  const photoUrl = person.photos?.find((ph) => !ph.default)?.url;
                  const isSelected = selectedPerson?.resourceName === person.resourceName;
                  return (
                    <li key={person.resourceName}>
                      <button
                        type="button"
                        onClick={() => setSelectedPerson(person)}
                        className={`w-full px-4 py-3 flex items-center gap-3 text-left transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-[#5EDCE6]/10 border-l-2 border-[#5EDCE6]'
                            : 'hover:bg-white/4 border-l-2 border-transparent'
                        }`}
                      >
                        {photoUrl ? (
                          <img
                            src={photoUrl}
                            alt=""
                            referrerPolicy="no-referrer"
                            className="w-9 h-9 rounded-full object-cover shrink-0 border border-white/10"
                          />
                        ) : (
                          <div className="w-9 h-9 rounded-full bg-[#D6A964]/20 border border-[#D6A964]/35 text-[#F2D196] text-xs font-bold flex items-center justify-center shrink-0">
                            {name.slice(0, 2).toUpperCase()}
                          </div>
                        )}
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-semibold text-[#F4EFE6] truncate">{name}</p>
                          <p className="text-xs text-stone-400 truncate">
                            {email || formatPersonPrimaryPhone(person) || '—'}
                          </p>
                        </div>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          <div className="lg:col-span-7 rounded-xl bg-[#14100C] border border-white/10 p-5">
            {!selectedPerson ? (
              <div className="py-14 text-center text-xs text-stone-500">
                {lang === 'zu'
                  ? 'Khetha oxhumana naye ukuze ubuke imininingwane yakhe.'
                  : 'Select a contact to view full details.'}
              </div>
            ) : (
              <div className="space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-white/10">
                  <div>
                    <h2 className="font-display text-xl font-bold text-[#F4EFE6]">
                      {formatPersonDisplayName(selectedPerson)}
                    </h2>
                    {selectedPerson.organizations?.[0] && (
                      <p className="text-xs text-[#D6A964] mt-0.5 flex items-center gap-1.5">
                        <Building2 className="w-3.5 h-3.5" />
                        <span>
                          {[
                            selectedPerson.organizations[0].title,
                            selectedPerson.organizations[0].name,
                          ]
                            .filter(Boolean)
                            .join(' · ')}
                        </span>
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {view === 'contacts' && (
                      <>
                        <button
                          type="button"
                          onClick={() => openEditForm(selectedPerson)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#5EDCE6] bg-[#5EDCE6]/10 border border-[#5EDCE6]/35 hover:bg-[#5EDCE6]/20 rounded-md cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          <span>{lang === 'zu' ? 'Hlela' : 'Edit'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => requestDeleteContact(selectedPerson)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#FF88AA] bg-[#E0527A]/10 border border-[#E0527A]/35 hover:bg-[#E0527A]/20 rounded-md cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>{lang === 'zu' ? 'Susa' : 'Delete'}</span>
                        </button>
                      </>
                    )}
                    {view === 'other' && (
                      <button
                        type="button"
                        onClick={() => requestCopyOtherContact(selectedPerson)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-[#0C0907] bg-[#5EDCE6] hover:brightness-110 rounded-md cursor-pointer"
                      >
                        <UserCheck className="w-3.5 h-3.5" />
                        <span>{lang === 'zu' ? 'Londoloza' : 'Save to My Contacts'}</span>
                      </button>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div className="space-y-1.5">
                    <p className="font-bold uppercase tracking-wider text-stone-500 flex items-center gap-1.5">
                      <Mail className="w-3.5 h-3.5" />
                      <span>Emails</span>
                    </p>
                    {selectedPerson.emailAddresses?.length ? (
                      selectedPerson.emailAddresses.map((e, i) => (
                        <p key={i} className="text-[#F4EFE6] break-all">
                          {e.value} {e.type ? <span className="text-stone-500">({e.type})</span> : null}
                        </p>
                      ))
                    ) : (
                      <p className="text-stone-500">—</p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <p className="font-bold uppercase tracking-wider text-stone-500 flex items-center gap-1.5">
                      <Phone className="w-3.5 h-3.5" />
                      <span>Phones</span>
                    </p>
                    {selectedPerson.phoneNumbers?.length ? (
                      selectedPerson.phoneNumbers.map((ph, i) => (
                        <p key={i} className="text-[#F4EFE6] font-mono">
                          {ph.value} {ph.type ? <span className="text-stone-500 font-sans">({ph.type})</span> : null}
                        </p>
                      ))
                    ) : (
                      <p className="text-stone-500">—</p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <p className="font-bold uppercase tracking-wider text-stone-500 flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5" />
                      <span>Addresses</span>
                    </p>
                    {selectedPerson.addresses?.length ? (
                      selectedPerson.addresses.map((a, i) => (
                        <p key={i} className="text-stone-200">{a.formattedValue || '—'}</p>
                      ))
                    ) : (
                      <p className="text-stone-500">—</p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <p className="font-bold uppercase tracking-wider text-stone-500 flex items-center gap-1.5">
                      <Cake className="w-3.5 h-3.5" />
                      <span>Birthday</span>
                    </p>
                    <p className="text-stone-200">
                      {formatBirthday(
                        selectedPerson.birthdays?.[0]?.date,
                        selectedPerson.birthdays?.[0]?.text
                      ) || '—'}
                    </p>
                  </div>
                </div>

                {selectedPerson.biographies?.[0]?.value && (
                  <div className="rounded-lg bg-[#0C0907] border border-white/10 p-3.5 space-y-1">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-stone-500">
                      Notes
                    </p>
                    <p className="text-xs text-stone-200 whitespace-pre-wrap leading-relaxed">
                      {selectedPerson.biographies[0].value}
                    </p>
                  </div>
                )}

                {view === 'contacts' && userGroups.length > 0 && (
                  <div className="pt-3 border-t border-white/10 flex flex-wrap items-center gap-2">
                    <select
                      aria-label="Select contact group"
                      value={selectedGroupForMember}
                      onChange={(e) => setSelectedGroupForMember(e.target.value)}
                      className="px-3 py-1.5 text-xs bg-[#0C0907] border border-white/15 rounded-md text-[#F4EFE6]"
                    >
                      <option value="">Add to group...</option>
                      {userGroups.map((g) => (
                        <option key={g.resourceName} value={g.resourceName}>
                          {g.formattedName || g.name}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      disabled={!selectedGroupForMember}
                      onClick={() =>
                        selectedGroupForMember &&
                        requestAddToGroup(selectedPerson, selectedGroupForMember)
                      }
                      className="px-3 py-1.5 text-xs font-semibold bg-[#D6A964]/20 border border-[#D6A964]/40 text-[#F2D196] rounded-md cursor-pointer disabled:opacity-40"
                    >
                      <Plus className="w-3.5 h-3.5 inline mr-1" />
                      Add
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Contact Groups Manager */}
      {view === 'groups' && (
        <div className="space-y-4">
          <form onSubmit={requestCreateGroup} className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              value={newGroupName}
              onChange={(e) => setNewGroupName(e.target.value)}
              placeholder={lang === 'zu' ? 'Igama leqembu elisha...' : 'New contact group name...'}
              className="flex-1 px-3 py-2 text-sm bg-[#14100C] border border-white/15 rounded-lg text-[#F4EFE6] placeholder:text-stone-500"
            />
            <button
              type="submit"
              disabled={!newGroupName.trim()}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-bold bg-[#D6A964] text-[#0C0907] rounded-lg cursor-pointer disabled:opacity-40"
            >
              <FolderPlus className="w-4 h-4" />
              <span>{lang === 'zu' ? 'Dala Iqembu' : 'Create Group'}</span>
            </button>
          </form>

          {isLoading ? (
            <div className="p-8 flex justify-center text-xs text-stone-400">
              <Loader2 className="w-4 h-4 animate-spin mr-2 text-[#5EDCE6]" />
              Loading groups...
            </div>
          ) : groups.length === 0 ? (
            <div className="rounded-xl bg-[#14100C] border border-white/10 p-8 text-center text-xs text-stone-400">
              No contact groups found yet.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {groups.map((group) => {
                const isUserGroup = group.groupType === 'USER_CONTACT_GROUP';
                const isRenaming = renamingGroup?.resourceName === group.resourceName;
                return (
                  <div
                    key={group.resourceName}
                    className="rounded-xl bg-[#14100C] border border-white/10 p-4 space-y-2.5"
                  >
                    {isRenaming ? (
                      <form onSubmit={requestRenameGroup} className="space-y-2">
                        <input
                          type="text"
                          value={renameValue}
                          onChange={(e) => setRenameValue(e.target.value)}
                          className="w-full px-2.5 py-1.5 text-xs bg-[#0C0907] border border-[#5EDCE6]/50 rounded text-[#F4EFE6]"
                        />
                        <div className="flex gap-2">
                          <button
                            type="submit"
                            className="px-2.5 py-1 text-xs font-bold bg-[#5EDCE6] text-[#0C0907] rounded cursor-pointer"
                          >
                            Save
                          </button>
                          <button
                            type="button"
                            onClick={() => setRenamingGroup(null)}
                            className="px-2.5 py-1 text-xs text-stone-400 hover:text-white cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      </form>
                    ) : (
                      <>
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="font-semibold text-sm text-[#F4EFE6]">
                              {group.formattedName || group.name}
                            </p>
                            <p className="text-xs text-stone-400 tabular-nums mt-0.5">
                              {group.memberCount ?? 0} members ·{' '}
                              {isUserGroup ? 'Custom label' : 'System'}
                            </p>
                          </div>
                          {isUserGroup && (
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                aria-label="Rename group"
                                onClick={() => {
                                  setRenamingGroup(group);
                                  setRenameValue(group.name || group.formattedName || '');
                                }}
                                className="p-1.5 text-stone-400 hover:text-[#5EDCE6] cursor-pointer"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                aria-label="Delete group"
                                onClick={() => requestDeleteGroup(group)}
                                className="p-1.5 text-stone-400 hover:text-[#FF88AA] cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          )}
                        </div>
                      </>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Authenticated User Profile (Addresses, Birthdays, Emails, Gender, Orgs, Phones) */}
      {view === 'profile' && (
        <div className="rounded-xl bg-[#14100C] border border-white/10 p-5">
          {isLoading ? (
            <div className="p-8 flex justify-center text-xs text-stone-400">
              <Loader2 className="w-4 h-4 animate-spin mr-2 text-[#5EDCE6]" />
              Loading your Google profile...
            </div>
          ) : !profile ? (
            <p className="text-xs text-stone-400">Profile data unavailable.</p>
          ) : (
            <div className="space-y-5">
              <div className="flex items-center gap-4 pb-4 border-b border-white/10">
                {profile.photos?.[0]?.url && (
                  <img
                    src={profile.photos[0].url}
                    alt=""
                    referrerPolicy="no-referrer"
                    className="w-14 h-14 rounded-full object-cover border border-[#D6A964]/40"
                  />
                )}
                <div>
                  <h2 className="font-display text-xl font-bold text-[#F4EFE6]">
                    {formatPersonDisplayName(profile)}
                  </h2>
                  <p className="text-xs text-stone-400">
                    {profile.genders?.[0]?.formattedValue || profile.genders?.[0]?.value || 'Google Account Profile'}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
                <div className="rounded-lg bg-[#0C0907] border border-white/10 p-3.5 space-y-1">
                  <p className="font-bold uppercase tracking-wider text-stone-500">Emails</p>
                  {profile.emailAddresses?.map((e, i) => (
                    <p key={i} className="text-[#F4EFE6] break-all">{e.value}</p>
                  )) || <p className="text-stone-500">—</p>}
                </div>

                <div className="rounded-lg bg-[#0C0907] border border-white/10 p-3.5 space-y-1">
                  <p className="font-bold uppercase tracking-wider text-stone-500">Phone Numbers</p>
                  {profile.phoneNumbers?.length ? (
                    profile.phoneNumbers.map((ph, i) => (
                      <p key={i} className="text-[#F4EFE6] font-mono">{ph.value}</p>
                    ))
                  ) : (
                    <p className="text-stone-500">—</p>
                  )}
                </div>

                <div className="rounded-lg bg-[#0C0907] border border-white/10 p-3.5 space-y-1">
                  <p className="font-bold uppercase tracking-wider text-stone-500">Birthday</p>
                  <p className="text-[#F4EFE6]">
                    {formatBirthday(profile.birthdays?.[0]?.date, profile.birthdays?.[0]?.text) || '—'}
                  </p>
                </div>

                <div className="rounded-lg bg-[#0C0907] border border-white/10 p-3.5 space-y-1">
                  <p className="font-bold uppercase tracking-wider text-stone-500">Addresses</p>
                  {profile.addresses?.length ? (
                    profile.addresses.map((a, i) => (
                      <p key={i} className="text-[#F4EFE6]">{a.formattedValue || '—'}</p>
                    ))
                  ) : (
                    <p className="text-stone-500">—</p>
                  )}
                </div>

                <div className="rounded-lg bg-[#0C0907] border border-white/10 p-3.5 space-y-1">
                  <p className="font-bold uppercase tracking-wider text-stone-500">Organizations</p>
                  {profile.organizations?.length ? (
                    profile.organizations.map((o, i) => (
                      <p key={i} className="text-[#F4EFE6]">
                        {[o.title, o.name].filter(Boolean).join(' · ') || '—'}
                      </p>
                    ))
                  ) : (
                    <p className="text-stone-500">—</p>
                  )}
                </div>

                <div className="rounded-lg bg-[#0C0907] border border-white/10 p-3.5 space-y-1">
                  <p className="font-bold uppercase tracking-wider text-stone-500">Gender</p>
                  <p className="text-[#F4EFE6]">
                    {profile.genders?.[0]?.formattedValue || profile.genders?.[0]?.value || '—'}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Create / Edit Contact Modal */}
      {showForm && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs"
        >
          <form
            onSubmit={submitContactForm}
            className="w-full max-w-lg rounded-xl bg-[#14100C] border border-[#D6A964]/35 shadow-2xl overflow-hidden"
          >
            <div className="px-5 py-3.5 border-b border-white/10 flex items-center justify-between">
              <h3 className="font-display text-base font-bold text-[#F4EFE6]">
                {editingPerson
                  ? lang === 'zu'
                    ? 'Hlela Oxhumana Naye'
                    : 'Edit Contact'
                  : lang === 'zu'
                    ? 'Oxhumana Naye Omusha'
                    : 'New Google Contact'}
              </h3>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="p-1 text-stone-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <label className="space-y-1">
                <span className="text-stone-400">First Name</span>
                <input
                  type="text"
                  value={draft.givenName}
                  onChange={(e) => setDraft({ ...draft, givenName: e.target.value })}
                  className="w-full px-3 py-2 bg-[#0C0907] border border-white/15 rounded-md text-[#F4EFE6]"
                />
              </label>
              <label className="space-y-1">
                <span className="text-stone-400">Last Name</span>
                <input
                  type="text"
                  value={draft.familyName}
                  onChange={(e) => setDraft({ ...draft, familyName: e.target.value })}
                  className="w-full px-3 py-2 bg-[#0C0907] border border-white/15 rounded-md text-[#F4EFE6]"
                />
              </label>
              <label className="space-y-1">
                <span className="text-stone-400">Email</span>
                <input
                  type="email"
                  value={draft.email}
                  onChange={(e) => setDraft({ ...draft, email: e.target.value })}
                  className="w-full px-3 py-2 bg-[#0C0907] border border-white/15 rounded-md text-[#F4EFE6]"
                />
              </label>
              <label className="space-y-1">
                <span className="text-stone-400">Phone</span>
                <input
                  type="tel"
                  value={draft.phone}
                  onChange={(e) => setDraft({ ...draft, phone: e.target.value })}
                  className="w-full px-3 py-2 bg-[#0C0907] border border-white/15 rounded-md text-[#F4EFE6]"
                />
              </label>
              <label className="space-y-1">
                <span className="text-stone-400">Organization</span>
                <input
                  type="text"
                  value={draft.organization}
                  onChange={(e) => setDraft({ ...draft, organization: e.target.value })}
                  className="w-full px-3 py-2 bg-[#0C0907] border border-white/15 rounded-md text-[#F4EFE6]"
                />
              </label>
              <label className="space-y-1">
                <span className="text-stone-400">Role / Title</span>
                <input
                  type="text"
                  value={draft.jobTitle}
                  onChange={(e) => setDraft({ ...draft, jobTitle: e.target.value })}
                  className="w-full px-3 py-2 bg-[#0C0907] border border-white/15 rounded-md text-[#F4EFE6]"
                />
              </label>
              <label className="space-y-1 sm:col-span-2">
                <span className="text-stone-400">Address</span>
                <input
                  type="text"
                  value={draft.address}
                  onChange={(e) => setDraft({ ...draft, address: e.target.value })}
                  className="w-full px-3 py-2 bg-[#0C0907] border border-white/15 rounded-md text-[#F4EFE6]"
                />
              </label>
              <label className="space-y-1 sm:col-span-2">
                <span className="text-stone-400">Notes</span>
                <textarea
                  rows={2}
                  value={draft.notes}
                  onChange={(e) => setDraft({ ...draft, notes: e.target.value })}
                  className="w-full px-3 py-2 bg-[#0C0907] border border-white/15 rounded-md text-[#F4EFE6]"
                />
              </label>
            </div>
            <div className="px-5 py-3 border-t border-white/10 bg-[#0E0B08] flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="px-4 py-2 text-xs font-semibold text-stone-300 bg-white/5 rounded-md cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-xs font-bold bg-[#D6A964] text-[#0C0907] rounded-md cursor-pointer"
              >
                {editingPerson ? 'Review Update' : 'Review & Create'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
