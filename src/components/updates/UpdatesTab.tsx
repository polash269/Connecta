import React, { useMemo } from 'react';
import { Camera, Pencil, Plus } from 'lucide-react';
import { useConnecta } from '../../context/ConnectaContext';
import type { StatusUpdate } from '../../types/connecta';
import { formatExpiryRemaining, formatRelativeTime } from '../../utils/format';
import { Avatar } from '../common/Avatar';

interface GroupedStatus {
  userId: string;
  items: StatusUpdate[];
  latest: StatusUpdate;
  hasUnviewed: boolean;
}

export function UpdatesTab() {
  const {
    currentUser,
    activeStatuses,
    getUserById,
    getRelation,
    openStatusViewer,
    setDetailView,
  } = useConnecta();

  const myStatuses = useMemo(
    () =>
      activeStatuses
        .filter((s) => s.userId === 'me')
        .sort((a, b) => b.createdAt - a.createdAt),
    [activeStatuses]
  );

  const { recentGroups, viewedGroups } = useMemo(() => {
    const map = new Map<string, StatusUpdate[]>();
    for (const s of activeStatuses) {
      if (s.userId === 'me') continue;
      if (getRelation(s.userId) !== 'connected') continue;
      const list = map.get(s.userId) || [];
      list.push(s);
      map.set(s.userId, list);
    }

    const recent: GroupedStatus[] = [];
    const viewed: GroupedStatus[] = [];

    map.forEach((list, userId) => {
      const sorted = [...list].sort((a, b) => b.createdAt - a.createdAt);
      const hasUnviewed = sorted.some((s) => !s.viewedByMe);
      const group: GroupedStatus = {
        userId,
        items: sorted,
        latest: sorted[0],
        hasUnviewed,
      };
      if (hasUnviewed) recent.push(group);
      else viewed.push(group);
    });

    recent.sort((a, b) => b.latest.createdAt - a.latest.createdAt);
    viewed.sort((a, b) => b.latest.createdAt - a.latest.createdAt);

    return { recentGroups: recent, viewedGroups: viewed };
  }, [activeStatuses, getRelation]);

  const latestMine = myStatuses[0];

  return (
    <div className="relative flex flex-col h-full bg-white dark:bg-[#182234]">
      <header className="h-14 shrink-0 px-5 flex items-center justify-between border-b border-slate-200/80 dark:border-[#273449]">
        <h1 className="text-xl font-bold tracking-[-0.02em] text-slate-900 dark:text-slate-50">
          Updates
        </h1>
        <span className="text-xs text-slate-500 dark:text-slate-400">
          Expires in 24h
        </span>
      </header>

      <div className="flex-1 overflow-y-auto connecta-scroll pb-28">
        {/* My Status */}
        <section className="px-5 pt-4 pb-3 border-b border-slate-100 dark:border-[#273449]/70">
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2.5">
            My Status
          </p>
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() =>
                latestMine
                  ? openStatusViewer('me')
                  : setDetailView({ kind: 'status-composer', initialType: 'photo' })
              }
              className="flex-1 min-h-[64px] -mx-2 px-2 py-1.5 rounded-2xl hover:bg-slate-50 dark:hover:bg-[#1F2B3F]/65 flex items-center gap-3.5 text-left transition-colors cursor-pointer"
            >
              <div className="relative">
                <Avatar
                  name={currentUser.fullName}
                  src={currentUser.avatarUrl}
                  tone={currentUser.avatarTone}
                  size="md"
                  statusRing={latestMine ? 'unviewed' : 'none'}
                  statusSegments={myStatuses.length}
                />
                {!latestMine && (
                  <span className="absolute -bottom-0.5 -right-0.5 w-5 h-5 rounded-full bg-[#16A6A1] text-white flex items-center justify-center border-2 border-white dark:border-[#182234]">
                    <Plus className="w-3 h-3 stroke-[3]" />
                  </span>
                )}
              </div>
              <div className="min-w-0">
                <p className="text-[15px] font-semibold text-slate-900 dark:text-slate-100">
                  My status
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                  {latestMine
                    ? `${myStatuses.length} ${myStatuses.length === 1 ? 'update' : 'updates'} · ${formatRelativeTime(latestMine.createdAt)} · ${formatExpiryRemaining(latestMine.expiresAt)}`
                    : 'Tap to share a text, photo, or video update'}
                </p>
              </div>
            </button>

            {latestMine && (
              <button
                type="button"
                onClick={() =>
                  setDetailView({ kind: 'status-composer', initialType: 'text' })
                }
                aria-label="Add another status update"
                className="min-h-[40px] px-3 rounded-xl bg-slate-100 dark:bg-[#1F2B3F] hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 whitespace-nowrap shrink-0 cursor-pointer"
              >
                Add
              </button>
            )}
          </div>
        </section>

        {/* Recent Updates */}
        <section className="px-5 pt-4 pb-2">
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">
            Recent updates
          </p>
          {recentGroups.length === 0 ? (
            <p className="py-5 text-sm text-slate-400 dark:text-slate-500">
              You are all caught up on recent updates.
            </p>
          ) : (
            <ul role="list" className="space-y-0.5">
              {recentGroups.map((group) => {
                const user = getUserById(group.userId);
                if (!user) return null;
                return (
                  <li key={group.userId}>
                    <button
                      type="button"
                      onClick={() => openStatusViewer(group.userId)}
                      className="w-full min-h-[68px] -mx-2 px-2 py-2 rounded-2xl hover:bg-slate-50 dark:hover:bg-[#1F2B3F]/65 flex items-center gap-3.5 text-left transition-colors cursor-pointer"
                    >
                      <Avatar
                        name={user.fullName}
                        src={user.avatarUrl}
                        tone={user.avatarTone}
                        size="md"
                        statusRing="unviewed"
                        statusSegments={group.items.length}
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-[15px] font-semibold text-slate-900 dark:text-slate-100 truncate">
                          {user.fullName}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 flex items-center gap-1.5 truncate">
                          <span>{formatRelativeTime(group.latest.createdAt)}</span>
                          <span aria-hidden="true">·</span>
                          <span className="capitalize">{group.latest.type}</span>
                          <span aria-hidden="true">·</span>
                          <span>{formatExpiryRemaining(group.latest.expiresAt)}</span>
                        </p>
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        {/* Viewed Updates */}
        {viewedGroups.length > 0 && (
          <section className="px-5 pt-4 pb-4 border-t border-slate-100 dark:border-[#273449]/70 mt-2">
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">
              Viewed updates
            </p>
            <ul role="list" className="space-y-0.5">
              {viewedGroups.map((group) => {
                const user = getUserById(group.userId);
                if (!user) return null;
                return (
                  <li key={group.userId}>
                    <button
                      type="button"
                      onClick={() => openStatusViewer(group.userId)}
                      className="w-full min-h-[68px] -mx-2 px-2 py-2 rounded-2xl hover:bg-slate-50 dark:hover:bg-[#1F2B3F]/65 flex items-center gap-3.5 text-left transition-colors cursor-pointer"
                    >
                      <Avatar
                        name={user.fullName}
                        src={user.avatarUrl}
                        tone={user.avatarTone}
                        size="md"
                        statusRing="viewed"
                        statusSegments={group.items.length}
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-[15px] font-medium text-slate-700 dark:text-slate-200 truncate">
                          {user.fullName}
                        </p>
                        <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5 flex items-center gap-1.5 truncate">
                          <span>{formatRelativeTime(group.latest.createdAt)}</span>
                          <span aria-hidden="true">·</span>
                          <span>{formatExpiryRemaining(group.latest.expiresAt)}</span>
                        </p>
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        )}

        <p className="px-5 pt-4 text-center text-[11.5px] text-slate-400 dark:text-slate-500">
          Status updates automatically disappear after 24 hours.
        </p>
      </div>

      {/* Dual FAB stack: secondary text status + primary photo/video status */}
      <div className="absolute bottom-5 right-5 flex flex-col items-center gap-3">
        <button
          type="button"
          onClick={() => setDetailView({ kind: 'status-composer', initialType: 'text' })}
          aria-label="Create text status"
          title="Text status"
          className="w-11 h-11 rounded-2xl bg-slate-100 dark:bg-[#1F2B3F] hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-100 border border-slate-200 dark:border-[#273449] shadow-sm flex items-center justify-center transition-all cursor-pointer"
        >
          <Pencil className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => setDetailView({ kind: 'status-composer', initialType: 'photo' })}
          aria-label="Create photo or video status"
          title="Photo or video status"
          className="w-14 h-14 rounded-2xl bg-[#16A6A1] hover:bg-[#128E8A] active:scale-95 text-white shadow-[0_10px_28px_-8px_rgba(22,166,161,0.65)] flex items-center justify-center transition-all cursor-pointer"
        >
          <Camera className="w-6 h-6" />
        </button>
      </div>
    </div>
  );
}
