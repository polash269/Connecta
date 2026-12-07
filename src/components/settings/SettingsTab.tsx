import React from 'react';
import {
  Bell,
  ChevronRight,
  Info,
  KeyRound,
  Lock,
  LogOut,
  Palette,
} from 'lucide-react';
import { useConnecta } from '../../context/ConnectaContext';
import type { SettingsSection } from '../../types/connecta';
import { Avatar } from '../common/Avatar';

export function SettingsTab() {
  const {
    currentUser,
    themeMode,
    relations,
    detailView,
    setDetailView,
    openConfirm,
    logout,
  } = useConnecta();

  const blockedCount = Object.values(relations).filter((r) => r === 'blocked').length;
  const activeSection = detailView.kind === 'settings' ? detailView.section : null;

  const items: {
    id: SettingsSection;
    title: string;
    subtitle: string;
    Icon: React.ComponentType<{ className?: string }>;
  }[] = [
    {
      id: 'account',
      title: 'Account',
      subtitle: 'Email, security, prototype data reset',
      Icon: KeyRound,
    },
    {
      id: 'privacy',
      title: 'Privacy',
      subtitle:
        blockedCount > 0
          ? `Visibility, read receipts · ${blockedCount} blocked`
          : 'Last seen, profile photo, read receipts',
      Icon: Lock,
    },
    {
      id: 'notifications',
      title: 'Notifications',
      subtitle: 'Message sounds, call vibration, previews',
      Icon: Bell,
    },
    {
      id: 'appearance',
      title: 'Appearance',
      subtitle: `Theme · ${themeMode.charAt(0).toUpperCase() + themeMode.slice(1)}`,
      Icon: Palette,
    },
    {
      id: 'about',
      title: 'About CONNECTA',
      subtitle: 'Version 1.0 · Prototype architecture info',
      Icon: Info,
    },
  ];

  const handleLogoutClick = () => {
    openConfirm({
      title: 'Log out of CONNECTA?',
      message: 'Your local prototype messages and theme preferences remain saved on this browser.',
      confirmLabel: 'Log Out',
      destructive: true,
      onConfirm: logout,
    });
  };

  return (
    <div className="flex flex-col h-full bg-white dark:bg-[#182234]">
      <header className="h-14 shrink-0 px-5 flex items-center justify-between border-b border-slate-200/80 dark:border-[#273449]">
        <h1 className="text-xl font-bold tracking-[-0.02em] text-slate-900 dark:text-slate-50">
          Settings
        </h1>
      </header>

      <div className="flex-1 overflow-y-auto connecta-scroll pb-8">
        {/* Profile summary row */}
        <div className="px-4 py-4 border-b border-slate-100 dark:border-[#273449]">
          <button
            type="button"
            onClick={() => setDetailView({ kind: 'settings', section: 'profile' })}
            className={`w-full p-3 rounded-2xl flex items-center justify-between gap-3 text-left transition-colors cursor-pointer ${
              activeSection === 'profile'
                ? 'bg-[#E6F6F5]/80 dark:bg-[#16A6A1]/15'
                : 'hover:bg-slate-50 dark:hover:bg-[#1F2B3F]/70'
            }`}
          >
            <div className="flex items-center gap-3.5 min-w-0">
              <Avatar
                name={currentUser.fullName}
                src={currentUser.avatarUrl}
                tone={currentUser.avatarTone}
                size="lg"
              />
              <div className="min-w-0">
                <p className="text-base font-bold text-slate-900 dark:text-slate-50 truncate">
                  {currentUser.fullName}
                </p>
                <p className="text-xs font-mono text-[#0E7471] dark:text-[#5EEAD4] truncate">
                  @{currentUser.connectaId}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                  {currentUser.about}
                </p>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
          </button>
        </div>

        {/* Settings navigation items */}
        <nav aria-label="Settings sections" className="px-3 py-3 space-y-1">
          {items.map(({ id, title, subtitle, Icon }) => {
            const isSelected = activeSection === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setDetailView({ kind: 'settings', section: id })}
                className={`w-full min-h-[62px] px-3.5 py-2.5 rounded-2xl flex items-center justify-between gap-3 text-left transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-[#E6F6F5]/80 dark:bg-[#16A6A1]/15'
                    : 'hover:bg-slate-50 dark:hover:bg-[#1F2B3F]/70'
                }`}
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                      isSelected
                        ? 'bg-[#16A6A1] text-white'
                        : 'bg-slate-100 dark:bg-[#1F2B3F] text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[15px] font-semibold text-slate-900 dark:text-slate-100 truncate">
                      {title}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                      {subtitle}
                    </p>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
              </button>
            );
          })}
        </nav>

        {/* Logout action */}
        <div className="px-4 pt-3 mt-2 border-t border-slate-100 dark:border-[#273449]">
          <button
            type="button"
            onClick={handleLogoutClick}
            className="w-full min-h-[52px] px-3.5 rounded-2xl flex items-center gap-3.5 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/35 text-sm font-semibold transition-colors cursor-pointer"
          >
            <div className="w-10 h-10 rounded-xl bg-rose-50 dark:bg-rose-950/50 flex items-center justify-center shrink-0">
              <LogOut className="w-5 h-5" />
            </div>
            <span>Log out</span>
          </button>
        </div>
      </div>
    </div>
  );
}
