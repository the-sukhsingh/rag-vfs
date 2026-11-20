import React, { useMemo, useState } from 'react';
import { Plus, Search } from 'lucide-react';
import { ApiKeyItem, GroupItem } from '../../knowledge-data';
import { CreateApiKeyModal, type ApiKeyType, type CreateApiKeyResult } from './create-api-key-modal';
import { ConfirmDeleteButton } from './confirm-delete-button';
import { KeysEmptyIllustration } from './keys-empty-illustration';
import { GroupConnect } from './group-connect';
import {
  EmptyRow,
  SortTh,
  TableFrame,
  TableHead,
  TablePager,
  Th,
  applySort,
  tableClass,
  tbodyClass,
  tdClass,
  trClass,
  useCycleSort,
  usePaged,
} from '../../table-kit';

export interface GroupKeysTabProps {
  activeGroup: GroupItem;
  groupKeys: ApiKeyItem[];
  onAddApiKey: (groupId: string, name: string, keyType?: ApiKeyType) => Promise<CreateApiKeyResult>;
  onDeleteKey: (keyId: string) => void;
  mounted: boolean;
}

type SortCol = 'name' | 'createdAt' | 'lastUsed' | 'requests';
/** Search shows up once a list is long enough to need it. */
const SEARCH_FROM = 6;

export function GroupKeysTab({ activeGroup, groupKeys, onAddApiKey, onDeleteKey, mounted }: GroupKeysTabProps) {
  const [keySearch, setKeySearch] = useState('');
  const [sort, toggleSort] = useCycleSort<SortCol>({ col: 'createdAt', dir: 'desc' });
  const [isCreateKeyOpen, setIsCreateKeyOpen] = useState(false);
  const [createKeyType, setCreateKeyType] = useState<ApiKeyType>('publishable');
  const hasKeys = groupKeys.length > 0;
  const keys = useMemo(() => {
    const q = keySearch.trim().toLowerCase();
    const list = q
      ? groupKeys.filter((k) => k.name.toLowerCase().includes(q) || k.prefix.toLowerCase().includes(q))
      : [...groupKeys];
    return applySort(list, sort, (a, b, col) =>
      col === 'requests' ? a.requests - b.requests : String(a[col]).localeCompare(String(b[col]))
    );
  }, [groupKeys, keySearch, sort]);

  const paged = usePaged(keys, [keySearch, sort]);

  const openCreate = (keyType: ApiKeyType = 'publishable') => {
    setCreateKeyType(keyType);
    setIsCreateKeyOpen(true);
  };

  return (
    <div className="space-y-10 pb-16">
      {mounted && isCreateKeyOpen && (
        <CreateApiKeyModal
          groupName={activeGroup.name}
          initialKeyType={createKeyType}
          onCreate={(name, keyType) => onAddApiKey(activeGroup.id, name, keyType)}
          onClose={() => setIsCreateKeyOpen(false)}
        />
      )}

      {/* Keys */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-neutral-900">API keys</h2>
            <p className="mt-1 text-[13px] text-neutral-500">
              Publishable keys run the website widget. Secret keys call the API from your servers.
            </p>
          </div>
          {hasKeys && (
            <div className="flex items-center gap-2">
              {groupKeys.length >= SEARCH_FROM && (
                <div className="relative">
                  <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-neutral-400" />
                  <input
                    type="search"
                    aria-label="Search keys"
                    placeholder="Search"
                    value={keySearch}
                    onChange={(e) => setKeySearch(e.target.value)}
                    className="h-9 w-44 rounded-lg border border-neutral-200 bg-white pl-8 pr-3 text-[13px] text-neutral-900 placeholder:text-neutral-400 transition-[border-color,box-shadow] duration-150 focus:border-neutral-400 focus:outline-none focus:ring-[3px] focus:ring-neutral-900/[0.06]"
                  />
                </div>
              )}
              <CreateButton onClick={() => openCreate()} />
            </div>
          )}
        </div>

        {hasKeys ? (
          <TableFrame label="API keys" footer={<TablePager paged={paged} noun="keys" />}>
            <table className={tableClass}>
              <TableHead>
                <SortTh label="Name" col="name" sort={sort} onSort={toggleSort} />
                <Th>Key</Th>
                <SortTh label="Created" col="createdAt" sort={sort} onSort={toggleSort} />
                <SortTh label="Last used" col="lastUsed" sort={sort} onSort={toggleSort} />
                <SortTh label="Requests" col="requests" sort={sort} onSort={toggleSort} align="right" />
                <Th className="w-12">
                  <span className="sr-only">Actions</span>
                </Th>
              </TableHead>
              <tbody className={tbodyClass}>
                {paged.rows.map((key) => (
                  <tr key={key.id} className={trClass}>
                    <td className={tdClass}>
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-neutral-900">{key.name}</span>
                        <span className="rounded-md bg-neutral-100 px-1.5 py-0.5 text-[10px] font-mono text-neutral-500">
                          {key.prefix.startsWith('sk_') ? 'secret' : 'publishable'}
                        </span>
                      </div>
                    </td>
                    <td className={`${tdClass} font-mono text-neutral-500`}>{key.prefix}</td>
                    <td className={`${tdClass} text-neutral-500`}>{key.createdAt}</td>
                    <td className={`${tdClass} text-neutral-500`}>{key.lastUsed}</td>
                    <td className={`${tdClass} text-right font-mono font-medium text-neutral-800`}>
                      {key.requests.toLocaleString()}
                    </td>
                    <td className={`${tdClass} text-right`}>
                      <ConfirmDeleteButton itemName={key.name} onConfirm={() => onDeleteKey(key.id)} />
                    </td>
                  </tr>
                ))}
                {keys.length === 0 && <EmptyRow colSpan={6}>No keys match “{keySearch}”.</EmptyRow>}
              </tbody>
            </table>
          </TableFrame>
        ) : (
          <div className="flex flex-col items-center rounded-2xl border border-neutral-200/80 bg-white px-6 pb-10 pt-6 text-center">
            <div className="w-full max-w-[520px]">
              <KeysEmptyIllustration />
            </div>
            <h3 className="mt-7 text-[15px] font-semibold text-neutral-900">Create your first key</h3>
            <p className="mt-1.5 max-w-sm text-[13px] leading-relaxed text-neutral-500 text-balance">
              A key connects {activeGroup.name} to your website or your backend. You'll see it once, so copy it when
              it's created.
            </p>
            <div className="mt-5">
              <CreateButton onClick={() => openCreate()} />
            </div>
          </div>
        )}
      </section>

      <GroupConnect
        activeGroup={activeGroup}
        groupKeys={groupKeys}
        mounted={mounted}
        onCreateKey={openCreate}
      />
    </div>
  );
}

function CreateButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex h-8 items-center gap-1.5 rounded-full bg-neutral-900 pl-3 pr-3.5 text-xs font-medium text-white transition-[background-color,transform] duration-150 ease-out hover:bg-neutral-800 active:scale-[0.96]"
    >
      <Plus className="h-3.5 w-3.5" strokeWidth={2} />
      Create key
    </button>
  );
}
