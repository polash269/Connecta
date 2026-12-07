import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Ban,
  Check,
  Clock,
  Copy,
  MessageSquare,
  Search,
  UserCheck,
  UserPlus,
  UserX,
  X,
} from 'lucide-react';
import { useConnecta } from '../../context/ConnectaContext';
import { mockContactRepository } from '../../services/repositories';
import type { UserProfile } from '../../types/connecta';
import { Avatar } from '../common/Avatar';

const SUGGESTED_IDS = ['kenji.sato', 'claire.bennett', 'devon.park', 'nadia.osei'];

interface ContactDiscoveryScreenProps {
  onClose: () => void;
}

/**
 * Contact Discovery — Searches users strictly by their unique CONNECTA ID.
 * Supports sending, cancelling, accepting, and rejecting connection requests,
 * as well as blocking/unblocking users.
 */
export function ContactDiscoveryScreen({ onClose }: ContactDiscoveryScreenProps) {
  const {
    currentUser,
    directory,
    relations,
    getRelation,
    openChat,
    sendConnectionRequest,
    cancelConnectionRequest,
    acceptConnectionRequest,
    rejectConnectionRequest,
    blockUser,
    unblockUser,
    openConfirm,
    showToast,
  } = useConnecta();

  const [query, setQuery] = useState('');
  const [searching, setSearching] = useState(false);
  const [results, setResults] = useState<UserProfile[]>([]);
  const [hasSearched, setHasSearched] = useState(false);

  useEffect(() => {
    const clean = query.trim().replace(/^@/, '');
    if (!clean) {
      setResults([]);
      setSearching(false);
      setHasSearched(false);
      return;
    }

    let cancelled = false;
    setSearching(true);
    mockContactRepository
      .searchByConnectaId(clean, directory, currentUser.connectaId)
      .then((found) => {
        if (cancelled) return;
        setResults(found);
        setSearching(false);
        setHasSearched(true);
      });

    return () => {
      cancelled = true;
    };
  }, [query, directory, currentUser.connectaId]);

  const incomingRequests = useMemo(
    () => directory.filter((u) => relations[u.id] === 'incoming_request'),
    [directory, relations]
  );

  const outgoingRequests = useMemo(
    () => directory.filter((u) => relations[u.id] === 'outgoing_request'),
    [directory, relations]
  );

  const discoverableSuggestions = useMemo(
    () => directory.filter((u) => relations[u.id] === 'none'),
    [directory, relations]
  );

  const handleCopyMyId = () => {
    navigator.clipboard?.writeText(`@${currentUser.connectaId}`).catch(() => {});
    showToast(`Copied @${currentUser.connectaId}`, 'success');
  };

  const confirmBlock = (user: UserProfile) => {
    openConfirm({
      title: `Block ${user.fullName}?`,
      message: `They won't be able to send you connection requests, messages, or calls until you unblock them in Privacy Settings.`,
      confirmLabel: 'Block User',
      destructive: true,
      onConfirm: () => blockUser(user.id),
    });
  };

  const renderUserRow = (user: UserProfile) => {
    const rel = getRelation(user.id);
    return (
      <div
        key={user.id}
        className="px-4 sm:px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3.5"
      >
        <div className="flex items-center gap-3.5 min-w-0">
          <Avatar
            name={user.fullName}
            src={user.avatarUrl}
            tone={user.avatarTone}
            size="md"
            isOnline={rel === 'connected' && user.isOnline}
          />
          <div className="min-w-0">
            <p className="text-[15px] font-semibold text-slate-900 dark:text-slate-100 truncate">
              {user.fullName}
            </p>
            <p className="text-xs font-mono text-[#0E7471] dark:text-[#5EEAD4] truncate">
              @{user.connectaId}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
              {user.about}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0 sm:pl-2">
          {rel === 'connected' && (
            <>
              <button
                type="button"
                onClick={() => openChat(user.id)}
                className="min-h-[40px] px-3.5 py-2 rounded-xl bg-[#16A6A1] hover:bg-[#128E8A] text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>Message</span>
              </button>
              <button
                type="button"
                onClick={() => confirmBlock(user)}
                aria-label={`Block ${user.fullName}`}
                title="Block user"
                className="min-h-[40px] min-w-[40px] rounded-xl text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 inline-flex items-center justify-center cursor-pointer"
              >
                <Ban className="w-4 h-4" />
              </button>
            </>
          )}

          {rel === 'incoming_request' && (
            <>
              <button
                type="button"
                onClick={() => acceptConnectionRequest(user.id)}
                className="min-h-[40px] px-3.5 py-2 rounded-xl bg-[#16A6A1] hover:bg-[#128E8A] text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
              >
                <Check className="w-3.5 h-3.5" />
                <span>Accept</span>
              </button>
              <button
                type="button"
                onClick={() => rejectConnectionRequest(user.id)}
                className="min-h-[40px] px-3 py-2 rounded-xl bg-slate-100 dark:bg-[#1F2B3F] hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-medium inline-flex items-center gap-1 whitespace-nowrap cursor-pointer"
              >
                <UserX className="w-3.5 h-3.5" />
                <span>Reject</span>
              </button>
              <button
                type="button"
                onClick={() => confirmBlock(user)}
                aria-label={`Block ${user.fullName}`}
                title="Block user"
                className="min-h-[40px] min-w-[40px] rounded-xl text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 inline-flex items-center justify-center cursor-pointer"
              >
                <Ban className="w-4 h-4" />
              </button>
            </>
          )}

          {rel === 'outgoing_request' && (
            <button
              type="button"
              onClick={() => cancelConnectionRequest(user.id)}
              className="min-h-[40px] px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-[#1F2B3F] hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              <Clock className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
              <span>Pending · Cancel</span>
            </button>
          )}

          {rel === 'blocked' && (
            <button
              type="button"
              onClick={() => unblockUser(user.id)}
              className="min-h-[40px] px-3.5 py-2 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 hover:bg-rose-100 dark:hover:bg-rose-950/60 text-xs font-semibold whitespace-nowrap cursor-pointer"
            >
              Blocked · Unblock
            </button>
          )}

          {rel === 'none' && (
            <>
              <button
                type="button"
                onClick={() => sendConnectionRequest(user.id)}
                className="min-h-[40px] px-3.5 py-2 rounded-xl bg-[#16A6A1] hover:bg-[#128E8A] text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span>Connect</span>
              </button>
              <button
                type="button"
                onClick={() => confirmBlock(user)}
                aria-label={`Block ${user.fullName}`}
                title="Block user"
                className="min-h-[40px] min-w-[40px] rounded-xl text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 inline-flex items-center justify-center cursor-pointer"
              >
                <Ban className="w-4 h-4" />
              </button>
            </>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="flex flex-col h-full bg-[#F8FAFC] dark:bg-[#111827]">
      <header className="h-16 shrink-0 px-4 sm:px-6 bg-white dark:bg-[#182234] border-b border-slate-200/80 dark:border-[#273449] flex items-center gap-3">
        <button
          type="button"
          onClick={onClose}
          aria-label="Back"
          className="min-h-[44px] min-w-[44px] -ml-1 inline-flex items-center justify-center rounded-xl text-slate-600 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#1F2B3F] cursor-pointer"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-50 leading-tight">
            Contact Discovery
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Find people using their unique CONNECTA ID
          </p>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto connecta-scroll p-4 sm:p-6">
        <div className="max-w-2xl mx-auto space-y-6">
          {/* Your CONNECTA ID Card */}
          <div className="rounded-3xl bg-white dark:bg-[#182234] border border-slate-200/85 dark:border-[#273449] p-4 sm:p-5 flex items-center justify-between gap-4">
            <div className="min-w-0">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Your unique CONNECTA ID
              </p>
              <p className="mt-0.5 text-base font-mono font-semibold text-slate-900 dark:text-slate-50 truncate">
                @{currentUser.connectaId}
              </p>
            </div>
            <button
              type="button"
              onClick={handleCopyMyId}
              className="min-h-[40px] px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-[#1F2B3F] hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Copy className="w-3.5 h-3.5" />
              <span>Copy ID</span>
            </button>
          </div>

          {/* Search strictly by CONNECTA ID */}
          <section>
            <label
              htmlFor="connecta-id-search"
              className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2"
            >
              Search by CONNECTA ID
            </label>
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="connecta-id-search"
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Enter ID, e.g. kenji.sato or @claire.bennett"
                className="w-full min-h-[50px] pl-11 pr-11 rounded-2xl bg-white dark:bg-[#182234] border border-slate-200 dark:border-[#273449] font-mono text-sm text-slate-900 dark:text-slate-50 placeholder:font-sans placeholder:text-slate-400 focus:border-[#16A6A1] focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Clear CONNECTA ID search"
                  className="absolute right-2 top-1/2 -translate-y-1/2 min-h-[38px] min-w-[38px] rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 inline-flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="mt-2.5 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span>Try:</span>
              {SUGGESTED_IDS.map((id) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setQuery(id)}
                  className="font-mono text-[#0E7471] dark:text-[#5EEAD4] hover:underline cursor-pointer"
                >
                  @{id}
                </button>
              ))}
            </div>

            {/* Search results / Loading skeleton / Empty state */}
            {searching && (
              <div className="mt-4 rounded-3xl bg-white dark:bg-[#182234] border border-slate-200/85 dark:border-[#273449] p-5 space-y-4">
                {[0, 1].map((i) => (
                  <div key={i} className="flex items-center gap-3.5 animate-pulse">
                    <div className="w-12 h-12 rounded-full bg-slate-200 dark:bg-slate-700" />
                    <div className="flex-1 space-y-2">
                      <div className="h-3.5 w-32 rounded bg-slate-200 dark:bg-slate-700" />
                      <div className="h-3 w-24 rounded bg-slate-100 dark:bg-slate-800" />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {!searching && hasSearched && (
              <div className="mt-4 rounded-3xl bg-white dark:bg-[#182234] border border-slate-200/85 dark:border-[#273449] overflow-hidden divide-y divide-slate-100 dark:divide-[#273449]/70">
                {results.length === 0 ? (
                  <div className="p-8 text-center">
                    <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      No matching CONNECTA ID
                    </p>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      Check the spelling of <span className="font-mono">@{query.trim().replace(/^@/, '')}</span> and try again.
                    </p>
                  </div>
                ) : (
                  results.map(renderUserRow)
                )}
              </div>
            )}
          </section>

          {/* Incoming Connection Requests */}
          <section>
            <div className="flex items-baseline justify-between mb-2">
              <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                Incoming requests
              </h3>
              <span className="text-xs font-mono tabular-nums text-slate-400">
                {incomingRequests.length}
              </span>
            </div>
            <div className="rounded-3xl bg-white dark:bg-[#182234] border border-slate-200/85 dark:border-[#273449] overflow-hidden divide-y divide-slate-100 dark:divide-[#273449]/70">
              {incomingRequests.length === 0 ? (
                <div className="px-5 py-6 flex items-center gap-3 text-sm text-slate-500 dark:text-slate-400">
                  <UserCheck className="w-4 h-4 text-slate-400 shrink-0" />
                  <span>No pending incoming requests right now.</span>
                </div>
              ) : (
                incomingRequests.map(renderUserRow)
              )}
            </div>
          </section>

          {/* Sent / Outgoing Requests */}
          {outgoingRequests.length > 0 && (
            <section>
              <div className="flex items-baseline justify-between mb-2">
                <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  Sent requests
                </h3>
                <span className="text-xs font-mono tabular-nums text-slate-400">
                  {outgoingRequests.length}
                </span>
              </div>
              <div className="rounded-3xl bg-white dark:bg-[#182234] border border-slate-200/85 dark:border-[#273449] overflow-hidden divide-y divide-slate-100 dark:divide-[#273449]/70">
                {outgoingRequests.map(renderUserRow)}
              </div>
            </section>
          )}

          {/* Directory Suggestions */}
          {discoverableSuggestions.length > 0 && (
            <section>
              <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">
                People in sample directory
              </h3>
              <div className="rounded-3xl bg-white dark:bg-[#182234] border border-slate-200/85 dark:border-[#273449] overflow-hidden divide-y divide-slate-100 dark:divide-[#273449]/70">
                {discoverableSuggestions.map(renderUserRow)}
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
