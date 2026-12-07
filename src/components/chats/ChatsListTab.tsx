import React, { useMemo } from 'react';
import {
  FileText,
  Image as ImageIcon,
  MessageSquarePlus,
  Mic,
  UserPlus,
  Video,
} from 'lucide-react';
import { useConnecta } from '../../context/ConnectaContext';
import type { Conversation, Message } from '../../types/connecta';
import { formatChatListTime } from '../../utils/format';
import { Avatar } from '../common/Avatar';
import { BrandLogo } from '../common/BrandLogo';
import { MessageTicks } from '../common/MessageTicks';

function getLastVisibleMessage(conv: Conversation): Message | undefined {
  for (let i = conv.messages.length - 1; i >= 0; i -= 1) {
    if (!conv.messages[i].deletedForMe) return conv.messages[i];
  }
  return undefined;
}

function LastMessagePreview({ message, isTyping }: { message?: Message; isTyping?: boolean }) {
  if (isTyping) {
    return (
      <span className="text-[#0E7471] dark:text-[#5EEAD4] font-medium truncate">
        Typing…
      </span>
    );
  }
  if (!message) {
    return (
      <span className="text-slate-400 dark:text-slate-500 italic truncate">
        Start a personal conversation
      </span>
    );
  }
  if (message.deletedForEveryone) {
    return (
      <span className="text-slate-400 dark:text-slate-500 italic truncate">
        This message was deleted
      </span>
    );
  }

  const iconClass = 'w-3.5 h-3.5 shrink-0 text-slate-400 dark:text-slate-500';

  if (message.type === 'image') {
    return (
      <span className="inline-flex items-center gap-1.5 truncate">
        <ImageIcon className={iconClass} />
        <span className="truncate">{message.mediaCaption || 'Photo'}</span>
      </span>
    );
  }
  if (message.type === 'video') {
    return (
      <span className="inline-flex items-center gap-1.5 truncate">
        <Video className={iconClass} />
        <span className="truncate">{message.mediaCaption || 'Video'}</span>
      </span>
    );
  }
  if (message.type === 'document') {
    return (
      <span className="inline-flex items-center gap-1.5 truncate">
        <FileText className={iconClass} />
        <span className="truncate">{message.fileName || 'Document'}</span>
      </span>
    );
  }
  if (message.type === 'voice') {
    return (
      <span className="inline-flex items-center gap-1.5 truncate">
        <Mic className={iconClass} />
        <span className="truncate tabular-nums">
          Voice message ({message.durationSec || 12}s)
        </span>
      </span>
    );
  }
  return <span className="truncate">{message.text}</span>;
}

/**
 * Chats Tab — Strictly personal 1:1 conversations.
 * Intentionally excludes chat search, group chats, communities, channels,
 * and pin/archive/mute actions per specification.
 */
export function ChatsListTab() {
  const {
    conversations,
    getUserById,
    getRelation,
    openChat,
    detailView,
    setDetailView,
    incomingRequestCount,
  } = useConnecta();

  const sortedConversations = useMemo(() => {
    return [...conversations]
      .filter((c) => {
        const rel = getRelation(c.participantId);
        return rel === 'connected' || rel === 'blocked';
      })
      .sort((a, b) => b.updatedAt - a.updatedAt);
  }, [conversations, getRelation]);

  const activeContactId = detailView.kind === 'chat' ? detailView.contactId : null;

  return (
    <div className="relative flex flex-col h-full bg-white dark:bg-[#182234]">
      {/* Compact top app bar (56px) */}
      <header className="h-14 shrink-0 px-5 flex items-center justify-between border-b border-slate-200/80 dark:border-[#273449]">
        <BrandLogo size="sm" />
        <button
          type="button"
          onClick={() => setDetailView({ kind: 'discovery' })}
          aria-label="Find contacts by CONNECTA ID"
          title="Contact Discovery"
          className="relative min-h-[44px] min-w-[44px] -mr-2 inline-flex items-center justify-center rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#1F2B3F] transition-colors cursor-pointer"
        >
          <UserPlus className="w-5 h-5" />
          {incomingRequestCount > 0 && (
            <span className="absolute top-2 right-2 min-w-[16px] h-4 px-1 rounded-full bg-[#16A6A1] text-white text-[10px] font-bold font-mono tabular-nums flex items-center justify-center">
              {incomingRequestCount}
            </span>
          )}
        </button>
      </header>

      {/* Section title row */}
      <div className="px-5 pt-4 pb-2 flex items-baseline justify-between">
        <h1 className="text-xl font-bold tracking-[-0.02em] text-slate-900 dark:text-slate-50">
          Chats
        </h1>
        <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
          {sortedConversations.length} personal
        </span>
      </div>

      {/* Incoming request inline prompt (if any) */}
      {incomingRequestCount > 0 && (
        <div className="px-4 pb-2">
          <button
            type="button"
            onClick={() => setDetailView({ kind: 'discovery' })}
            className="w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-2xl bg-[#E6F6F5] dark:bg-[#16A6A1]/15 hover:bg-[#d7f1ef] dark:hover:bg-[#16A6A1]/22 text-left transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <UserPlus className="w-4 h-4 shrink-0 text-[#0E7471] dark:text-[#5EEAD4]" />
              <span className="text-xs font-medium text-[#0E7471] dark:text-[#5EEAD4] truncate">
                {incomingRequestCount} pending connection{' '}
                {incomingRequestCount === 1 ? 'request' : 'requests'}
              </span>
            </div>
            <span className="text-xs font-semibold text-[#0E7471] dark:text-[#5EEAD4] whitespace-nowrap shrink-0">
              Review
            </span>
          </button>
        </div>
      )}

      {/* Conversation list */}
      <div className="flex-1 overflow-y-auto connecta-scroll pb-24">
        {sortedConversations.length === 0 ? (
          <div className="flex flex-col items-center justify-center text-center px-8 py-20">
            <div className="w-14 h-14 rounded-2xl bg-slate-100 dark:bg-[#1F2B3F] flex items-center justify-center text-slate-400 mb-4">
              <MessageSquarePlus className="w-6 h-6" />
            </div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              No conversations yet
            </h2>
            <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400 max-w-xs">
              Find friends using their unique CONNECTA ID to begin a personal chat.
            </p>
            <button
              type="button"
              onClick={() => setDetailView({ kind: 'discovery' })}
              className="mt-5 min-h-[44px] px-5 py-2.5 rounded-2xl bg-[#16A6A1] hover:bg-[#128E8A] text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              Find Contacts
            </button>
          </div>
        ) : (
          <ul role="list" className="divide-y divide-slate-100 dark:divide-[#273449]/60">
            {sortedConversations.map((conv) => {
              const user = getUserById(conv.participantId);
              if (!user) return null;
              const isBlocked = getRelation(user.id) === 'blocked';
              const isSelected = activeContactId === user.id;
              const lastMsg = getLastVisibleMessage(conv);
              const hasUnread = !isBlocked && conv.unreadCount > 0;

              return (
                <li key={conv.id}>
                  <button
                    type="button"
                    onClick={() => openChat(user.id)}
                    className={`w-full min-h-[76px] px-5 py-3 flex items-center gap-3.5 text-left transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[#E6F6F5]/75 dark:bg-[#16A6A1]/14'
                        : 'hover:bg-slate-50 dark:hover:bg-[#1F2B3F]/65'
                    }`}
                  >
                    <Avatar
                      name={user.fullName}
                      src={user.avatarUrl}
                      tone={user.avatarTone}
                      size="md"
                      isOnline={!isBlocked && user.isOnline}
                    />

                    <div className="flex-1 min-w-0">
                      <div className="flex items-baseline justify-between gap-2">
                        <span
                          className={`text-[15px] truncate ${
                            hasUnread
                              ? 'font-bold text-slate-900 dark:text-white'
                              : 'font-semibold text-slate-900 dark:text-slate-100'
                          }`}
                        >
                          {user.fullName}
                        </span>
                        <span
                          className={`text-xs font-mono tabular-nums whitespace-nowrap shrink-0 ${
                            hasUnread
                              ? 'text-[#0E7471] dark:text-[#5EEAD4] font-semibold'
                              : 'text-slate-400 dark:text-slate-500'
                          }`}
                        >
                          {lastMsg ? formatChatListTime(lastMsg.timestamp) : ''}
                        </span>
                      </div>

                      <div className="mt-1 flex items-center justify-between gap-2">
                        <div
                          className={`flex items-center gap-1 min-w-0 text-[13.5px] leading-snug ${
                            hasUnread
                              ? 'text-slate-800 dark:text-slate-100 font-medium'
                              : 'text-slate-500 dark:text-slate-400'
                          }`}
                        >
                          {isBlocked ? (
                            <span className="text-rose-600 dark:text-rose-400 text-xs font-medium">
                              Blocked contact
                            </span>
                          ) : (
                            <>
                              {lastMsg &&
                                lastMsg.senderId === 'me' &&
                                !lastMsg.deletedForEveryone &&
                                !conv.isTyping && (
                                  <MessageTicks status={lastMsg.status} />
                                )}
                              <LastMessagePreview
                                message={lastMsg}
                                isTyping={conv.isTyping}
                              />
                            </>
                          )}
                        </div>

                        {hasUnread && (
                          <span
                            aria-label={`${conv.unreadCount} unread messages`}
                            className="min-w-[22px] h-[22px] px-1.5 rounded-full bg-[#16A6A1] text-white text-[11px] font-bold font-mono tabular-nums flex items-center justify-center shrink-0"
                          >
                            {conv.unreadCount}
                          </span>
                        )}
                      </div>
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {/* Material 3 Floating New-Chat Button */}
      <button
        type="button"
        onClick={() => setDetailView({ kind: 'discovery' })}
        aria-label="Start new chat"
        title="New chat via CONNECTA ID"
        className="absolute bottom-5 right-5 w-14 h-14 rounded-2xl bg-[#16A6A1] hover:bg-[#128E8A] active:scale-95 text-white shadow-[0_10px_28px_-8px_rgba(22,166,161,0.65)] flex items-center justify-center transition-all cursor-pointer"
      >
        <MessageSquarePlus className="w-6 h-6" />
      </button>
    </div>
  );
}
