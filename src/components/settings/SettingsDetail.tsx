import React, { useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Camera,
  Check,
  CheckCircle2,
  Monitor,
  Moon,
  RotateCcw,
  Sun,
  Trash2,
} from 'lucide-react';
import { useConnecta } from '../../context/ConnectaContext';
import type {
  AvatarTone,
  PrivacyVisibility,
  SettingsSection,
  ThemeMode,
} from '../../types/connecta';
import { validateConnectaIdFormat } from '../../utils/format';
import { Avatar } from '../common/Avatar';
import { BrandLogo } from '../common/BrandLogo';

interface ToggleRowProps {
  title: string;
  description: string;
  checked: boolean;
  onChange: (next: boolean) => void;
}

function ToggleRow({ title, description, checked, onChange }: ToggleRowProps) {
  return (
    <div className="px-5 py-4 flex items-center justify-between gap-4">
      <div className="min-w-0">
        <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">{title}</p>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
          {description}
        </p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative w-12 h-7 rounded-full transition-colors shrink-0 cursor-pointer ${
          checked ? 'bg-[#16A6A1]' : 'bg-slate-300 dark:bg-slate-600'
        }`}
      >
        <span
          className={`absolute top-1 left-1 w-5 h-5 rounded-full bg-white shadow-xs transition-transform ${
            checked ? 'translate-x-5' : 'translate-x-0'
          }`}
        />
      </button>
    </div>
  );
}

const TONE_SWATCHES: { tone: AvatarTone; cls: string }[] = [
  { tone: 'teal', cls: 'bg-[#16A6A1]' },
  { tone: 'slate', cls: 'bg-slate-600' },
  { tone: 'indigo', cls: 'bg-indigo-500' },
  { tone: 'emerald', cls: 'bg-emerald-500' },
  { tone: 'amber', cls: 'bg-amber-500' },
  { tone: 'rose', cls: 'bg-rose-500' },
];

const SECTION_TITLES: Record<SettingsSection, string> = {
  profile: 'Profile Information',
  account: 'Account Settings',
  privacy: 'Privacy Settings',
  notifications: 'Notifications',
  appearance: 'Appearance',
  about: 'About CONNECTA',
};

interface SettingsDetailProps {
  section: SettingsSection;
  onClose: () => void;
}

export function SettingsDetail({ section, onClose }: SettingsDetailProps) {
  const {
    currentUser,
    isConnectaIdAvailable,
    updateProfile,
    settings,
    themeMode,
    setThemeMode,
    updatePrivacy,
    updateNotifications,
    directory,
    relations,
    unblockUser,
    openConfirm,
    resetDemoData,
    setScreen,
    showToast,
  } = useConnecta();

  const [fullName, setFullName] = useState(currentUser.fullName);
  const [connectaId, setConnectaId] = useState(currentUser.connectaId);
  const [about, setAbout] = useState(currentUser.about);
  const [avatarUrl, setAvatarUrl] = useState<string | undefined>(currentUser.avatarUrl);
  const [avatarTone, setAvatarTone] = useState<AvatarTone>(currentUser.avatarTone);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const idCheck = useMemo(() => {
    const fmt = validateConnectaIdFormat(connectaId);
    if (!fmt.valid) return { ...fmt, available: false };
    const unchanged = fmt.normalized === currentUser.connectaId.toLowerCase();
    const available = unchanged || isConnectaIdAvailable(fmt.normalized);
    return {
      ...fmt,
      available,
      error: available ? undefined : `@${fmt.normalized} is already taken.`,
    };
  }, [connectaId, currentUser.connectaId, isConnectaIdAvailable]);

  const blockedUsers = useMemo(
    () => directory.filter((u) => relations[u.id] === 'blocked'),
    [directory, relations]
  );

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setAvatarUrl(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (fullName.trim().length < 2) {
      showToast('Enter a valid display name.', 'error');
      return;
    }
    if (!idCheck.valid || !idCheck.available) {
      showToast(idCheck.error || 'Choose a valid unique CONNECTA ID.', 'error');
      return;
    }
    updateProfile({
      fullName: fullName.trim(),
      connectaId: idCheck.normalized,
      about: about.trim() || 'Hey there! I am using CONNECTA.',
      avatarUrl,
      avatarTone,
    });
  };

  return (
    <div className="flex flex-col h-full bg-[#F8FAFC] dark:bg-[#111827]">
      <header className="h-16 shrink-0 px-4 sm:px-6 bg-white dark:bg-[#182234] border-b border-slate-200/80 dark:border-[#273449] flex items-center gap-3">
        <button
          type="button"
          onClick={onClose}
          aria-label="Back to settings"
          className="md:hidden min-h-[44px] min-w-[44px] -ml-1 inline-flex items-center justify-center rounded-xl text-slate-600 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#1F2B3F] cursor-pointer"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h2 className="text-base font-semibold text-slate-900 dark:text-slate-50">
          {SECTION_TITLES[section]}
        </h2>
      </header>

      <div className="flex-1 overflow-y-auto connecta-scroll p-4 sm:p-6 lg:p-8">
        <div className="max-w-xl mx-auto space-y-6">
          {section === 'profile' && (
            <form
              onSubmit={handleSaveProfile}
              className="rounded-3xl bg-white dark:bg-[#182234] border border-slate-200/85 dark:border-[#273449] p-6 space-y-5"
            >
              <div className="flex flex-col sm:flex-row items-center gap-5 pb-5 border-b border-slate-100 dark:border-[#273449]">
                <div className="relative">
                  <Avatar
                    name={fullName || 'You'}
                    src={avatarUrl}
                    tone={avatarTone}
                    size="xl"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    aria-label="Change profile photo"
                    className="absolute -bottom-1 -right-1 w-9 h-9 rounded-full bg-[#16A6A1] hover:bg-[#128E8A] text-white flex items-center justify-center border-2 border-white dark:border-[#182234] shadow-sm cursor-pointer"
                  >
                    <Camera className="w-4 h-4" />
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoUpload}
                    className="hidden"
                  />
                </div>
                <div className="space-y-2.5 text-center sm:text-left">
                  <div className="flex flex-wrap justify-center sm:justify-start gap-2">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="min-h-[38px] px-3.5 rounded-xl bg-slate-100 dark:bg-[#1F2B3F] hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-100 cursor-pointer"
                    >
                      Upload photo
                    </button>
                    {avatarUrl && (
                      <button
                        type="button"
                        onClick={() => setAvatarUrl(undefined)}
                        className="min-h-[38px] px-3 rounded-xl text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Remove
                      </button>
                    )}
                  </div>
                  {!avatarUrl && (
                    <div className="flex items-center justify-center sm:justify-start gap-2">
                      {TONE_SWATCHES.map((s) => (
                        <button
                          key={s.tone}
                          type="button"
                          onClick={() => setAvatarTone(s.tone)}
                          aria-label={`${s.tone} monogram tone`}
                          className={`w-6 h-6 rounded-full ${s.cls} cursor-pointer ${
                            avatarTone === s.tone
                              ? 'ring-2 ring-offset-2 ring-[#16A6A1] dark:ring-offset-[#182234]'
                              : 'opacity-70 hover:opacity-100'
                          }`}
                        />
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div>
                <label
                  htmlFor="edit-name"
                  className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5"
                >
                  Full name
                </label>
                <input
                  id="edit-name"
                  type="text"
                  maxLength={48}
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full min-h-[46px] px-4 rounded-2xl bg-[#F8FAFC] dark:bg-[#111827] border border-slate-200 dark:border-[#273449] text-sm text-slate-900 dark:text-slate-50 focus:border-[#16A6A1] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="edit-id"
                  className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5"
                >
                  CONNECTA ID
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 font-mono text-sm text-slate-400">
                    @
                  </span>
                  <input
                    id="edit-id"
                    type="text"
                    maxLength={24}
                    value={connectaId}
                    onChange={(e) =>
                      setConnectaId(e.target.value.replace(/\s+/g, '').toLowerCase())
                    }
                    className="w-full min-h-[46px] pl-9 pr-10 font-mono text-sm rounded-2xl bg-[#F8FAFC] dark:bg-[#111827] border border-slate-200 dark:border-[#273449] text-slate-900 dark:text-slate-50 focus:border-[#16A6A1] focus:outline-none"
                  />
                  <span className="absolute right-3.5 top-1/2 -translate-y-1/2">
                    {idCheck.valid && idCheck.available ? (
                      <CheckCircle2 className="w-4 h-4 text-[#16A6A1]" />
                    ) : (
                      <AlertCircle className="w-4 h-4 text-rose-500" />
                    )}
                  </span>
                </div>
                {idCheck.error && (
                  <p className="mt-1.5 text-xs text-rose-600 dark:text-rose-400">
                    {idCheck.error}
                  </p>
                )}
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label
                    htmlFor="edit-bio"
                    className="block text-sm font-medium text-slate-700 dark:text-slate-200"
                  >
                    About / Bio
                  </label>
                  <span className="text-xs font-mono tabular-nums text-slate-400">
                    {about.length}/140
                  </span>
                </div>
                <textarea
                  id="edit-bio"
                  rows={3}
                  maxLength={140}
                  value={about}
                  onChange={(e) => setAbout(e.target.value)}
                  className="w-full px-4 py-3 rounded-2xl bg-[#F8FAFC] dark:bg-[#111827] border border-slate-200 dark:border-[#273449] text-sm text-slate-900 dark:text-slate-50 focus:border-[#16A6A1] focus:outline-none resize-none"
                />
              </div>

              <div className="flex justify-end pt-1">
                <button
                  type="submit"
                  className="min-h-[46px] px-6 rounded-2xl bg-[#16A6A1] hover:bg-[#128E8A] text-white text-sm font-semibold cursor-pointer"
                >
                  Save Changes
                </button>
              </div>
            </form>
          )}

          {section === 'account' && (
            <div className="space-y-4">
              <div className="rounded-3xl bg-white dark:bg-[#182234] border border-slate-200/85 dark:border-[#273449] divide-y divide-slate-100 dark:divide-[#273449]">
                <div className="px-5 py-4 flex items-center justify-between gap-4">
                  <div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Email address
                    </p>
                    <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
                      {currentUser.email}
                    </p>
                  </div>
                  <span className="text-xs font-medium text-[#0E7471] dark:text-[#5EEAD4]">
                    Verified
                  </span>
                </div>
                <div className="px-5 py-4 flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      Password recovery
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      Preview the forgot-password reset workflow
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setScreen('forgot-password')}
                    className="min-h-[40px] px-3.5 rounded-xl bg-slate-100 dark:bg-[#1F2B3F] hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 whitespace-nowrap cursor-pointer"
                  >
                    Reset Password
                  </button>
                </div>
              </div>

              <div className="rounded-3xl bg-white dark:bg-[#182234] border border-slate-200/85 dark:border-[#273449] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Restore sample prototype data
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Clears local edits and reloads the initial sample chats, statuses, and calls.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    openConfirm({
                      title: 'Reset prototype data?',
                      message:
                        'All custom messages, status updates, and profile edits saved locally in this browser will be restored to default sample data.',
                      confirmLabel: 'Reset Data',
                      destructive: true,
                      onConfirm: resetDemoData,
                    })
                  }
                  className="min-h-[42px] px-4 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 hover:bg-rose-100 dark:hover:bg-rose-950/60 text-xs font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset Data</span>
                </button>
              </div>
            </div>
          )}

          {section === 'privacy' && (
            <div className="space-y-5">
              <div className="rounded-3xl bg-white dark:bg-[#182234] border border-slate-200/85 dark:border-[#273449] divide-y divide-slate-100 dark:divide-[#273449]">
                {(
                  [
                    {
                      key: 'lastSeen',
                      label: 'Last seen & online',
                      value: settings.privacy.lastSeen,
                    },
                    {
                      key: 'profilePhoto',
                      label: 'Profile photo',
                      value: settings.privacy.profilePhoto,
                    },
                    {
                      key: 'about',
                      label: 'About / Bio',
                      value: settings.privacy.about,
                    },
                  ] as const
                ).map((row) => (
                  <div
                    key={row.key}
                    className="px-5 py-4 flex items-center justify-between gap-4"
                  >
                    <label
                      htmlFor={`priv-${row.key}`}
                      className="text-sm font-semibold text-slate-900 dark:text-slate-100"
                    >
                      {row.label}
                    </label>
                    <select
                      id={`priv-${row.key}`}
                      value={row.value}
                      onChange={(e) =>
                        updatePrivacy({
                          [row.key]: e.target.value as PrivacyVisibility,
                        })
                      }
                      className="min-h-[40px] px-3 rounded-xl bg-[#F8FAFC] dark:bg-[#111827] border border-slate-200 dark:border-[#273449] text-xs font-medium text-slate-800 dark:text-slate-100 focus:border-[#16A6A1] focus:outline-none cursor-pointer"
                    >
                      <option value="everyone">Everyone</option>
                      <option value="contacts">My contacts</option>
                      <option value="nobody">Nobody</option>
                    </select>
                  </div>
                ))}

                <ToggleRow
                  title="Read receipts"
                  description="When turned off, sent messages stay at delivered ticks instead of seen."
                  checked={settings.privacy.readReceipts}
                  onChange={(val) => updatePrivacy({ readReceipts: val })}
                />
              </div>

              <section>
                <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2 px-1">
                  Blocked contacts ({blockedUsers.length})
                </h3>
                <div className="rounded-3xl bg-white dark:bg-[#182234] border border-slate-200/85 dark:border-[#273449] divide-y divide-slate-100 dark:divide-[#273449]">
                  {blockedUsers.length === 0 ? (
                    <p className="px-5 py-6 text-sm text-slate-500 dark:text-slate-400">
                      No blocked contacts.
                    </p>
                  ) : (
                    blockedUsers.map((u) => (
                      <div
                        key={u.id}
                        className="px-5 py-3.5 flex items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <Avatar
                            name={u.fullName}
                            src={u.avatarUrl}
                            tone={u.avatarTone}
                            size="sm"
                          />
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                              {u.fullName}
                            </p>
                            <p className="text-xs font-mono text-slate-500 dark:text-slate-400 truncate">
                              @{u.connectaId}
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => unblockUser(u.id)}
                          className="min-h-[38px] px-3.5 rounded-xl bg-slate-100 dark:bg-[#1F2B3F] hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-semibold text-[#0E7471] dark:text-[#5EEAD4] cursor-pointer"
                        >
                          Unblock
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </section>
            </div>
          )}

          {section === 'notifications' && (
            <div className="rounded-3xl bg-white dark:bg-[#182234] border border-slate-200/85 dark:border-[#273449] divide-y divide-slate-100 dark:divide-[#273449]">
              <ToggleRow
                title="Message sounds"
                description="Play a calm chime for incoming personal messages."
                checked={settings.notifications.messageSound}
                onChange={(val) => updateNotifications({ messageSound: val })}
              />
              <ToggleRow
                title="Call vibration"
                description="Vibrate gently when receiving audio or video calls."
                checked={settings.notifications.callVibration}
                onChange={(val) => updateNotifications({ callVibration: val })}
              />
              <ToggleRow
                title="Message previews"
                description="Show sender name and message snippet inside alerts."
                checked={settings.notifications.showPreview}
                onChange={(val) => updateNotifications({ showPreview: val })}
              />
              <ToggleRow
                title="Status update reminders"
                description="Highlight new 24-hour updates from connected contacts."
                checked={settings.notifications.statusUpdates}
                onChange={(val) => updateNotifications({ statusUpdates: val })}
              />
            </div>
          )}

          {section === 'appearance' && (
            <div className="space-y-5">
              <div className="rounded-3xl bg-white dark:bg-[#182234] border border-slate-200/85 dark:border-[#273449] p-5">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Theme mode
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 mb-4">
                  Choose Light, Dark, or follow your device system appearance.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {(
                    [
                      {
                        id: 'light',
                        label: 'Light',
                        desc: '#F8FAFC canvas',
                        Icon: Sun,
                        previewBg: 'bg-[#F8FAFC]',
                        previewCard: 'bg-white border-slate-200',
                      },
                      {
                        id: 'dark',
                        label: 'Dark',
                        desc: '#111827 canvas',
                        Icon: Moon,
                        previewBg: 'bg-[#111827]',
                        previewCard: 'bg-[#182234] border-slate-700',
                      },
                      {
                        id: 'system',
                        label: 'System',
                        desc: 'Match device',
                        Icon: Monitor,
                        previewBg: 'bg-gradient-to-r from-[#F8FAFC] from-50% to-[#111827] to-50%',
                        previewCard: 'bg-white/90 border-slate-300',
                      },
                    ] as {
                      id: ThemeMode;
                      label: string;
                      desc: string;
                      Icon: React.ComponentType<{ className?: string }>;
                      previewBg: string;
                      previewCard: string;
                    }[]
                  ).map((opt) => {
                    const active = themeMode === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setThemeMode(opt.id)}
                        className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                          active
                            ? 'border-[#16A6A1] bg-[#E6F6F5]/60 dark:bg-[#16A6A1]/14 ring-1 ring-[#16A6A1]'
                            : 'border-slate-200 dark:border-[#273449] hover:border-slate-300 dark:hover:border-slate-600'
                        }`}
                      >
                        <div
                          className={`h-16 rounded-xl ${opt.previewBg} p-2 flex flex-col justify-between border border-slate-200/70 dark:border-slate-700/70 mb-3`}
                        >
                          <div className={`w-10 h-2.5 rounded-md border ${opt.previewCard}`} />
                          <div className="w-12 h-3 rounded-md bg-[#16A6A1] self-end" />
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-900 dark:text-slate-100">
                            <opt.Icon className="w-4 h-4 text-[#16A6A1]" />
                            {opt.label}
                          </span>
                          {active && <Check className="w-4 h-4 text-[#16A6A1]" />}
                        </div>
                        <p className="mt-0.5 text-[11px] font-mono text-slate-500 dark:text-slate-400">
                          {opt.desc}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="rounded-3xl bg-white dark:bg-[#182234] border border-slate-200/85 dark:border-[#273449] p-5 flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Accent color
                  </p>
                  <p className="text-xs font-mono text-slate-500 dark:text-slate-400 mt-0.5">
                    CONNECTA Teal · #16A6A1
                  </p>
                </div>
                <span className="w-9 h-9 rounded-xl bg-[#16A6A1] shadow-inner" />
              </div>
            </div>
          )}

          {section === 'about' && (
            <div className="rounded-3xl bg-white dark:bg-[#182234] border border-slate-200/85 dark:border-[#273449] p-6 sm:p-8 space-y-6">
              <div className="flex flex-col items-center text-center">
                <BrandLogo size="lg" />
                <p className="mt-2.5 text-sm font-medium text-[#0E7471] dark:text-[#5EEAD4]">
                  Connect. Communicate. Collaborate.
                </p>
                <p className="mt-1 text-xs font-mono text-slate-400">
                  Interactive Prototype · Version 1.0.0
                </p>
              </div>

              <div className="pt-5 border-t border-slate-100 dark:border-[#273449] space-y-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                <p>
                  CONNECTA is designed strictly for calm, personal one-to-one
                  communication — without group chats, channels, communities, or
                  algorithmic distractions.
                </p>
                <p>
                  <strong className="font-semibold text-slate-900 dark:text-slate-100">
                    Prototype Notice:
                  </strong>{' '}
                  This build is an interactive frontend prototype powered by mock
                  data persisted locally in your browser. Authentication, message
                  delivery, file storage, status expiry, and audio/video calls are
                  simulated and are not connected to a live backend.
                </p>
              </div>

              <div className="pt-5 border-t border-slate-100 dark:border-[#273449]">
                <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-3">
                  Planned production integrations (adapter-ready)
                </h3>
                <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-300">
                  <li>· Firebase Authentication — Email sign-in, verification & recovery</li>
                  <li>· Cloud Firestore — Personal conversations, requests & 24h status TTL</li>
                  <li>· Firebase Storage — Profile avatars, media attachments & voice notes</li>
                  <li>· Firebase Cloud Messaging — Push notifications & alerts</li>
                  <li>· WebRTC — Peer-to-peer encrypted audio & video calling</li>
                </ul>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
