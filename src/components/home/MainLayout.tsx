import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  CircleDashed,
  MessageCircle,
  Phone,
  Settings,
  UserPlus,
} from 'lucide-react';
import { useConnecta } from '../../context/ConnectaContext';
import type { HomeTab } from '../../types/connecta';
import { CallsTab } from '../calls/CallsTab';
import { NewCallPanel } from '../calls/NewCallPanel';
import { ChatsListTab } from '../chats/ChatsListTab';
import { IndividualChatScreen } from '../chats/IndividualChatScreen';
import { BrandLogo } from '../common/BrandLogo';
import { ContactDiscoveryScreen } from '../discovery/ContactDiscoveryScreen';
import { SettingsDetail } from '../settings/SettingsDetail';
import { SettingsTab } from '../settings/SettingsTab';
import { StatusComposer } from '../updates/StatusComposer';
import { UpdatesTab } from '../updates/UpdatesTab';

function DesktopEmptyCanvas() {
  const { activeTab, setDetailView } = useConnecta();

  const heading =
    activeTab === 'updates'
      ? 'Share a 24-hour update'
      : activeTab === 'calls'
      ? 'Start a clear personal call'
      : activeTab === 'settings'
      ? 'Customize CONNECTA'
      : 'Select a conversation';

  const body =
    activeTab === 'updates'
      ? 'Pick a contact on the left to view their status updates, or create a text, photo, or video update that disappears after 24 hours.'
      : activeTab === 'calls'
      ? 'Choose an audio or video button from your call log, or start a new call with any connected contact.'
      : activeTab === 'settings'
      ? 'Select a settings section on the left to edit your profile, switch between Light, Dark, and System themes, or review privacy options.'
      : 'Open a direct one-to-one chat on the left, or discover someone new using their unique CONNECTA ID.';

  return (
    <div className="h-full w-full flex flex-col items-center justify-center p-10 text-center bg-[#F8FAFC] dark:bg-[#111827] chat-canvas-pattern">
      <div className="max-w-sm flex flex-col items-center">
        <div className="mb-5 opacity-95">
          <BrandLogo size="lg" showWordmark={false} />
        </div>
        <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
          {heading}
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
          {body}
        </p>

        {activeTab === 'chats' && (
          <button
            type="button"
            onClick={() => setDetailView({ kind: 'discovery' })}
            className="mt-6 min-h-[44px] px-5 py-2.5 rounded-2xl bg-[#16A6A1] hover:bg-[#128E8A] text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap cursor-pointer"
          >
            <UserPlus className="w-4 h-4" />
            <span>Find by CONNECTA ID</span>
          </button>
        )}

        {activeTab === 'updates' && (
          <button
            type="button"
            onClick={() => setDetailView({ kind: 'status-composer', initialType: 'text' })}
            className="mt-6 min-h-[44px] px-5 py-2.5 rounded-2xl bg-[#16A6A1] hover:bg-[#128E8A] text-white text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer"
          >
            Create Status Update
          </button>
        )}

        {activeTab === 'calls' && (
          <button
            type="button"
            onClick={() => setDetailView({ kind: 'new-call' })}
            className="mt-6 min-h-[44px] px-5 py-2.5 rounded-2xl bg-[#16A6A1] hover:bg-[#128E8A] text-white text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer"
          >
            Start New Call
          </button>
        )}

        <p className="mt-10 text-xs text-slate-400 dark:text-slate-500">
          Connect. Communicate. Collaborate.
        </p>
      </div>
    </div>
  );
}

/**
 * Adaptive Split-Pane Shell:
 * - Mobile (< md): Single-column list with fixed 4-tab bottom navigation bar;
 *   detail views slide in full-screen.
 * - Desktop (>= md): Full-bleed 2-column split pane with exact 4-tab bottom
 *   navigation docked at the base of the master column.
 */
export function MainLayout() {
  const {
    activeTab,
    setActiveTab,
    detailView,
    setDetailView,
    totalUnreadCount,
    unviewedStatusCount,
  } = useConnecta();

  const hasDetailOpen = detailView.kind !== 'empty';

  const handleTabSelect = (tab: HomeTab) => {
    setActiveTab(tab);
    if (typeof window !== 'undefined' && window.innerWidth >= 768) {
      if (tab === 'settings' && detailView.kind !== 'settings') {
        setDetailView({ kind: 'settings', section: 'appearance' });
      } else if (tab !== 'settings' && detailView.kind === 'settings') {
        setDetailView({ kind: 'empty' });
      }
    } else {
      setDetailView({ kind: 'empty' });
    }
  };

  // Exactly four bottom navigation tabs per specification
  const navTabs: {
    id: HomeTab;
    label: string;
    Icon: React.ComponentType<{ className?: string }>;
    badgeCount?: number;
    hasDot?: boolean;
  }[] = [
    {
      id: 'chats',
      label: 'Chats',
      Icon: MessageCircle,
      badgeCount: totalUnreadCount,
    },
    {
      id: 'updates',
      label: 'Updates',
      Icon: CircleDashed,
      hasDot: unviewedStatusCount > 0,
    },
    {
      id: 'calls',
      label: 'Calls',
      Icon: Phone,
    },
    {
      id: 'settings',
      label: 'Settings',
      Icon: Settings,
    },
  ];

  const renderDetailContent = () => {
    switch (detailView.kind) {
      case 'chat':
        return (
          <IndividualChatScreen
            contactId={detailView.contactId}
            onBack={() => setDetailView({ kind: 'empty' })}
          />
        );
      case 'discovery':
        return (
          <ContactDiscoveryScreen onClose={() => setDetailView({ kind: 'empty' })} />
        );
      case 'status-composer':
        return (
          <StatusComposer
            initialType={detailView.initialType}
            onClose={() => setDetailView({ kind: 'empty' })}
          />
        );
      case 'new-call':
        return <NewCallPanel onClose={() => setDetailView({ kind: 'empty' })} />;
      case 'settings':
        return (
          <SettingsDetail
            section={detailView.section}
            onClose={() => setDetailView({ kind: 'empty' })}
          />
        );
      default:
        return <DesktopEmptyCanvas />;
    }
  };

  return (
    <div className="h-dvh w-full flex overflow-hidden bg-[#F8FAFC] dark:bg-[#111827]">
      {/* Left Master Column (always visible on desktop; hidden beneath detail on mobile) */}
      <aside
        className={`w-full md:w-[380px] lg:w-[416px] shrink-0 h-full flex flex-col border-r border-slate-200/85 dark:border-[#273449] bg-white dark:bg-[#182234] ${
          hasDetailOpen ? 'hidden md:flex' : 'flex'
        }`}
      >
        {/* Active tab view */}
        <div className="flex-1 min-h-0 overflow-hidden">
          {activeTab === 'chats' && <ChatsListTab />}
          {activeTab === 'updates' && <UpdatesTab />}
          {activeTab === 'calls' && <CallsTab />}
          {activeTab === 'settings' && <SettingsTab />}
        </div>

        {/* Exact 4-Tab Material Design 3 Bottom Navigation Bar */}
        <nav
          aria-label="Primary navigation"
          className="shrink-0 bg-white/95 dark:bg-[#182234]/95 backdrop-blur-md border-t border-slate-200/85 dark:border-[#273449] pb-safe"
        >
          <div className="grid grid-cols-4 h-16 items-center px-1.5">
            {navTabs.map(({ id, label, Icon, badgeCount, hasDot }) => {
              const isActive = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => handleTabSelect(id)}
                  aria-current={isActive ? 'page' : undefined}
                  className="min-h-[48px] flex flex-col items-center justify-center gap-0.5 rounded-xl transition-colors cursor-pointer group"
                >
                  <span
                    className={`relative w-14 h-8 rounded-full flex items-center justify-center transition-colors ${
                      isActive
                        ? 'bg-[#16A6A1]/16 text-[#0E7471] dark:text-[#5EEAD4]'
                        : 'text-slate-500 dark:text-slate-400 group-hover:bg-slate-100 dark:group-hover:bg-[#1F2B3F]'
                    }`}
                  >
                    <Icon
                      className={`w-[20px] h-[20px] ${
                        isActive ? 'stroke-[2.3]' : 'stroke-[1.9]'
                      }`}
                    />
                    {badgeCount && badgeCount > 0 ? (
                      <span className="absolute -top-0.5 right-2 min-w-[17px] h-[17px] px-1 rounded-full bg-[#16A6A1] text-white text-[10px] font-bold font-mono tabular-nums flex items-center justify-center">
                        {badgeCount > 99 ? '99+' : badgeCount}
                      </span>
                    ) : hasDot ? (
                      <span
                        aria-label="Unviewed status updates"
                        className="absolute top-1 right-3.5 w-2 h-2 rounded-full bg-[#16A6A1]"
                      />
                    ) : null}
                  </span>
                  <span
                    className={`text-[11px] leading-tight whitespace-nowrap ${
                      isActive
                        ? 'font-semibold text-[#0E7471] dark:text-[#5EEAD4]'
                        : 'font-medium text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    {label}
                  </span>
                </button>
              );
            })}
          </div>
        </nav>
      </aside>

      {/* Right Fluid Detail Pane (desktop split-pane / mobile full-screen view) */}
      <main
        className={`flex-1 min-w-0 h-full overflow-hidden ${
          hasDetailOpen ? 'flex' : 'hidden md:flex'
        }`}
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={
              detailView.kind === 'chat'
                ? `chat-${detailView.contactId}`
                : detailView.kind === 'settings'
                ? `settings-${detailView.section}`
                : detailView.kind
            }
            initial={{ opacity: 0.6 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0.6 }}
            transition={{ duration: 0.12 }}
            className="w-full h-full"
          >
            {renderDetailContent()}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}
