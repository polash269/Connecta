import React from 'react';
import {
  Phone,
  PhoneCall,
  PhoneIncoming,
  PhoneMissed,
  PhoneOutgoing,
  Video,
} from 'lucide-react';
import { useConnecta } from '../../context/ConnectaContext';
import { formatCallDurationWords, formatChatListTime } from '../../utils/format';
import { Avatar } from '../common/Avatar';

export function CallsTab() {
  const { calls, getUserById, getRelation, startCall, setDetailView } = useConnecta();

  return (
    <div className="relative flex flex-col h-full bg-white dark:bg-[#182234]">
      <header className="h-14 shrink-0 px-5 flex items-center justify-between border-b border-slate-200/80 dark:border-[#273449]">
        <h1 className="text-xl font-bold tracking-[-0.02em] text-slate-900 dark:text-slate-50">
          Calls
        </h1>
        <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
          {calls.length} recent
        </span>
      </header>

      <div className="flex-1 overflow-y-auto connecta-scroll pb-24">
        {calls.length === 0 ? (
          <div className="flex flex-col items-center justify-center text-center px-8 py-20">
            <div className="w-14 h-14 rounded-2xl bg-slate-100 dark:bg-[#1F2B3F] flex items-center justify-center text-slate-400 mb-4">
              <Phone className="w-6 h-6" />
            </div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              No recent calls
            </h2>
            <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400 max-w-xs">
              Start an audio or video call with any connected contact.
            </p>
            <button
              type="button"
              onClick={() => setDetailView({ kind: 'new-call' })}
              className="mt-5 min-h-[44px] px-5 py-2.5 rounded-2xl bg-[#16A6A1] hover:bg-[#128E8A] text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              Start a Call
            </button>
          </div>
        ) : (
          <ul role="list" className="divide-y divide-slate-100 dark:divide-[#273449]/60">
            {calls.map((call) => {
              const user = getUserById(call.contactId);
              if (!user) return null;
              const isBlocked = getRelation(user.id) === 'blocked';
              const isMissed = call.direction === 'missed';

              const DirectionIcon = isMissed
                ? PhoneMissed
                : call.direction === 'incoming'
                ? PhoneIncoming
                : PhoneOutgoing;

              const directionLabel = isMissed
                ? 'Missed'
                : call.direction === 'incoming'
                ? 'Incoming'
                : 'Outgoing';

              return (
                <li
                  key={call.id}
                  className="min-h-[74px] px-5 py-3 flex items-center justify-between gap-3 hover:bg-slate-50 dark:hover:bg-[#1F2B3F]/65 transition-colors"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <Avatar
                      name={user.fullName}
                      src={user.avatarUrl}
                      tone={user.avatarTone}
                      size="md"
                    />
                    <div className="min-w-0">
                      <p
                        className={`text-[15px] font-semibold truncate ${
                          isMissed
                            ? 'text-rose-600 dark:text-rose-400'
                            : 'text-slate-900 dark:text-slate-100'
                        }`}
                      >
                        {user.fullName}
                      </p>
                      <div className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 truncate">
                        <DirectionIcon
                          className={`w-3.5 h-3.5 shrink-0 ${
                            isMissed
                              ? 'text-rose-500'
                              : 'text-[#16A6A1]'
                          }`}
                        />
                        <span className={isMissed ? 'text-rose-600 dark:text-rose-400 font-medium' : ''}>
                          {directionLabel}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">
                          {formatChatListTime(call.timestamp)}
                        </span>
                        {!isMissed && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono tabular-nums">
                              {formatCallDurationWords(call.durationSec)}
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-0.5 shrink-0">
                    <button
                      type="button"
                      disabled={isBlocked}
                      onClick={() => startCall(user.id, 'audio')}
                      aria-label={`Audio call ${user.fullName}`}
                      title="Audio call"
                      className="min-h-[44px] min-w-[44px] rounded-xl inline-flex items-center justify-center text-[#0E7471] dark:text-[#5EEAD4] hover:bg-[#E6F6F5] dark:hover:bg-[#16A6A1]/15 disabled:opacity-35 transition-colors cursor-pointer"
                    >
                      <Phone className="w-[18px] h-[18px]" />
                    </button>
                    <button
                      type="button"
                      disabled={isBlocked}
                      onClick={() => startCall(user.id, 'video')}
                      aria-label={`Video call ${user.fullName}`}
                      title="Video call"
                      className="min-h-[44px] min-w-[44px] rounded-xl inline-flex items-center justify-center text-[#0E7471] dark:text-[#5EEAD4] hover:bg-[#E6F6F5] dark:hover:bg-[#16A6A1]/15 disabled:opacity-35 transition-colors cursor-pointer"
                    >
                      <Video className="w-[18px] h-[18px]" />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {/* Floating New-Call Button */}
      <button
        type="button"
        onClick={() => setDetailView({ kind: 'new-call' })}
        aria-label="Start a new call"
        title="Start a new call"
        className="absolute bottom-5 right-5 w-14 h-14 rounded-2xl bg-[#16A6A1] hover:bg-[#128E8A] active:scale-95 text-white shadow-[0_10px_28px_-8px_rgba(22,166,161,0.65)] flex items-center justify-center transition-all cursor-pointer"
      >
        <PhoneCall className="w-6 h-6" />
      </button>
    </div>
  );
}
