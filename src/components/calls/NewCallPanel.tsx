import React, { useMemo } from 'react';
import { ArrowLeft, Phone, UserPlus, Video } from 'lucide-react';
import { useConnecta } from '../../context/ConnectaContext';
import { Avatar } from '../common/Avatar';

interface NewCallPanelProps {
  onClose: () => void;
}

export function NewCallPanel({ onClose }: NewCallPanelProps) {
  const { directory, relations, startCall, setDetailView } = useConnecta();

  const connectedContacts = useMemo(
    () =>
      directory
        .filter((u) => relations[u.id] === 'connected')
        .sort((a, b) => a.fullName.localeCompare(b.fullName)),
    [directory, relations]
  );

  return (
    <div className="flex flex-col h-full bg-[#F8FAFC] dark:bg-[#111827]">
      <header className="h-16 shrink-0 px-4 sm:px-6 bg-white dark:bg-[#182234] border-b border-slate-200/80 dark:border-[#273449] flex items-center gap-3">
        <button
          type="button"
          onClick={onClose}
          aria-label="Back to calls"
          className="min-h-[44px] min-w-[44px] -ml-1 inline-flex items-center justify-center rounded-xl text-slate-600 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#1F2B3F] cursor-pointer"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-50 leading-tight">
            Start a new call
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Select a connected contact for audio or video
          </p>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto connecta-scroll p-4 sm:p-6">
        <div className="max-w-xl mx-auto">
          {connectedContacts.length === 0 ? (
            <div className="rounded-3xl bg-white dark:bg-[#182234] border border-slate-200 dark:border-[#273449] p-10 text-center">
              <p className="text-base font-semibold text-slate-900 dark:text-slate-100">
                No connected contacts
              </p>
              <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
                Connect with someone via their CONNECTA ID before calling.
              </p>
              <button
                type="button"
                onClick={() => setDetailView({ kind: 'discovery' })}
                className="mt-5 min-h-[44px] px-5 py-2.5 rounded-2xl bg-[#16A6A1] hover:bg-[#128E8A] text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
              >
                <UserPlus className="w-4 h-4" />
                <span>Find Contacts</span>
              </button>
            </div>
          ) : (
            <div className="rounded-3xl bg-white dark:bg-[#182234] border border-slate-200/85 dark:border-[#273449] overflow-hidden divide-y divide-slate-100 dark:divide-[#273449]/70">
              {connectedContacts.map((user) => (
                <div
                  key={user.id}
                  className="px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <Avatar
                      name={user.fullName}
                      src={user.avatarUrl}
                      tone={user.avatarTone}
                      size="md"
                      isOnline={user.isOnline}
                    />
                    <div className="min-w-0">
                      <p className="text-[15px] font-semibold text-slate-900 dark:text-slate-100 truncate">
                        {user.fullName}
                      </p>
                      <p className="text-xs font-mono text-slate-500 dark:text-slate-400 truncate mt-0.5">
                        @{user.connectaId}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => startCall(user.id, 'audio')}
                      aria-label={`Audio call ${user.fullName}`}
                      className="min-h-[44px] min-w-[44px] rounded-xl bg-slate-100 dark:bg-[#1F2B3F] hover:bg-[#E6F6F5] dark:hover:bg-[#16A6A1]/20 text-[#0E7471] dark:text-[#5EEAD4] inline-flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <Phone className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => startCall(user.id, 'video')}
                      aria-label={`Video call ${user.fullName}`}
                      className="min-h-[44px] min-w-[44px] rounded-xl bg-[#16A6A1] hover:bg-[#128E8A] text-white inline-flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <Video className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          <p className="mt-4 text-center text-xs text-slate-400 dark:text-slate-500">
            Calls are simulated in this frontend prototype · Designed for future WebRTC integration.
          </p>
        </div>
      </div>
    </div>
  );
}
