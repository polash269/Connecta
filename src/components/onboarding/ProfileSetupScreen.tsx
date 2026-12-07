import React, { useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { AlertCircle, Camera, CheckCircle2, Trash2 } from 'lucide-react';
import { useConnecta } from '../../context/ConnectaContext';
import type { AvatarTone } from '../../types/connecta';
import { validateConnectaIdFormat } from '../../utils/format';
import { Avatar } from '../common/Avatar';
import { BrandLogo } from '../common/BrandLogo';

const TONE_OPTIONS: { tone: AvatarTone; swatch: string; label: string }[] = [
  { tone: 'teal', swatch: 'bg-[#16A6A1]', label: 'Teal' },
  { tone: 'slate', swatch: 'bg-slate-600', label: 'Slate' },
  { tone: 'indigo', swatch: 'bg-indigo-500', label: 'Indigo' },
  { tone: 'emerald', swatch: 'bg-emerald-500', label: 'Emerald' },
  { tone: 'amber', swatch: 'bg-amber-500', label: 'Amber' },
  { tone: 'rose', swatch: 'bg-rose-500', label: 'Rose' },
];

const QUICK_BIOS = [
  'Quiet conversations & good coffee.',
  'Available for direct messages.',
  'Working remotely — say hello!',
];

export function ProfileSetupScreen() {
  const { currentUser, isConnectaIdAvailable, completeProfileSetup, showToast } = useConnecta();
  const [fullName, setFullName] = useState(
    currentUser.fullName === 'Alex Mercer' ? '' : currentUser.fullName
  );
  const [connectaId, setConnectaId] = useState('');
  const [about, setAbout] = useState('');
  const [avatarUrl, setAvatarUrl] = useState<string | undefined>(undefined);
  const [avatarTone, setAvatarTone] = useState<AvatarTone>('teal');
  const [submitted, setSubmitted] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const idValidation = useMemo(() => {
    const fmt = validateConnectaIdFormat(connectaId);
    if (!fmt.valid) return { ...fmt, available: false };
    const available = isConnectaIdAvailable(fmt.normalized);
    return {
      ...fmt,
      available,
      error: available ? undefined : `@${fmt.normalized} is already taken. Choose another ID.`,
    };
  }, [connectaId, isConnectaIdAvailable]);

  const handlePhotoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      showToast('Please select an image file.', 'error');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setAvatarUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleNameChange = (val: string) => {
    setFullName(val);
    // Suggest an ID smoothly when the user hasn't edited it manually
    if (!connectaId.trim() && val.trim().length >= 3) {
      const suggestion = val
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9\s]/g, '')
        .replace(/\s+/g, '.')
        .slice(0, 20);
      if (suggestion.length >= 3) {
        setConnectaId(suggestion);
      }
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    if (fullName.trim().length < 2) return;
    if (!idValidation.valid || !idValidation.available) return;

    completeProfileSetup({
      fullName: fullName.trim(),
      connectaId: idValidation.normalized,
      about: about.trim() || 'Hey there! I am using CONNECTA.',
      avatarUrl,
      avatarTone,
    });
  };

  return (
    <div className="min-h-dvh w-full bg-[#F8FAFC] dark:bg-[#111827] flex flex-col">
      <header className="w-full max-w-5xl mx-auto px-6 py-5 flex items-center justify-between">
        <BrandLogo size="sm" />
        <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
          Step 2 of 2 · Profile setup
        </span>
      </header>

      <main className="flex-1 flex items-center justify-center px-5 py-6">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
          className="w-full max-w-lg rounded-3xl bg-white dark:bg-[#182234] border border-slate-200/85 dark:border-[#273449] p-6 sm:p-8 shadow-sm"
        >
          <h1 className="text-2xl font-bold tracking-[-0.025em] text-slate-900 dark:text-slate-50">
            Set up your profile
          </h1>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300">
            Add a photo, your display name, and a unique CONNECTA ID so friends can find you.
          </p>

          <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
            {/* Avatar uploader + tone swatches */}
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
                  aria-label="Upload profile photo"
                  className="absolute -bottom-1 -right-1 w-9 h-9 rounded-full bg-[#16A6A1] hover:bg-[#128E8A] text-white flex items-center justify-center shadow-md border-2 border-white dark:border-[#182234] transition-colors cursor-pointer"
                >
                  <Camera className="w-4 h-4" />
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoSelect}
                  className="hidden"
                />
              </div>

              <div className="flex-1 text-center sm:text-left">
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-slate-100 dark:bg-[#1F2B3F] hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-100 transition-colors cursor-pointer"
                  >
                    Upload photo
                  </button>
                  {avatarUrl && (
                    <button
                      type="button"
                      onClick={() => setAvatarUrl(undefined)}
                      className="min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Remove
                    </button>
                  )}
                </div>
                {!avatarUrl && (
                  <div className="mt-3 flex items-center justify-center sm:justify-start gap-2">
                    <span className="text-xs text-slate-500 dark:text-slate-400 mr-1">
                      Monogram:
                    </span>
                    {TONE_OPTIONS.map((opt) => (
                      <button
                        key={opt.tone}
                        type="button"
                        onClick={() => setAvatarTone(opt.tone)}
                        aria-label={`Select ${opt.label} avatar color`}
                        className={`w-6 h-6 rounded-full ${opt.swatch} transition-transform cursor-pointer ${
                          avatarTone === opt.tone
                            ? 'ring-2 ring-offset-2 ring-[#16A6A1] dark:ring-offset-[#182234] scale-110'
                            : 'opacity-75 hover:opacity-100'
                        }`}
                      />
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Full Name */}
            <div>
              <label
                htmlFor="setup-name"
                className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5"
              >
                Full name
              </label>
              <input
                id="setup-name"
                type="text"
                maxLength={48}
                value={fullName}
                onChange={(e) => handleNameChange(e.target.value)}
                placeholder="Jordan Taylor"
                className={`w-full min-h-[48px] px-4 rounded-2xl bg-[#F8FAFC] dark:bg-[#111827] border text-sm text-slate-900 dark:text-slate-50 placeholder:text-slate-400 focus:border-[#16A6A1] focus:outline-none ${
                  submitted && fullName.trim().length < 2
                    ? 'border-rose-400 dark:border-rose-500'
                    : 'border-slate-200 dark:border-[#273449]'
                }`}
              />
              {submitted && fullName.trim().length < 2 && (
                <p className="mt-1.5 text-xs text-rose-600 dark:text-rose-400">
                  Enter your full name (at least 2 characters).
                </p>
              )}
            </div>

            {/* Unique CONNECTA ID */}
            <div>
              <label
                htmlFor="setup-id"
                className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5"
              >
                Unique CONNECTA ID
              </label>
              <div className="relative">
                <span
                  aria-hidden="true"
                  className="absolute left-4 top-1/2 -translate-y-1/2 font-mono text-sm text-slate-400"
                >
                  @
                </span>
                <input
                  id="setup-id"
                  type="text"
                  maxLength={24}
                  value={connectaId}
                  onChange={(e) => setConnectaId(e.target.value.replace(/\s+/g, '').toLowerCase())}
                  placeholder="jordan.taylor"
                  className={`w-full min-h-[48px] pl-9 pr-11 font-mono text-sm rounded-2xl bg-[#F8FAFC] dark:bg-[#111827] border text-slate-900 dark:text-slate-50 placeholder:text-slate-400 focus:border-[#16A6A1] focus:outline-none ${
                    (connectaId || submitted) && (!idValidation.valid || !idValidation.available)
                      ? 'border-rose-400 dark:border-rose-500'
                      : connectaId && idValidation.available
                      ? 'border-[#16A6A1]'
                      : 'border-slate-200 dark:border-[#273449]'
                  }`}
                />
                {connectaId && (
                  <span className="absolute right-3.5 top-1/2 -translate-y-1/2">
                    {idValidation.valid && idValidation.available ? (
                      <CheckCircle2 className="w-4 h-4 text-[#16A6A1]" aria-label="Available" />
                    ) : (
                      <AlertCircle className="w-4 h-4 text-rose-500" aria-label="Unavailable" />
                    )}
                  </span>
                )}
              </div>

              {(connectaId || submitted) && idValidation.error ? (
                <p className="mt-1.5 text-xs text-rose-600 dark:text-rose-400">
                  {idValidation.error}
                </p>
              ) : connectaId && idValidation.available ? (
                <p className="mt-1.5 text-xs text-[#0E7471] dark:text-[#5EEAD4]">
                  @{idValidation.normalized} is available.
                </p>
              ) : (
                <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
                  Friends find you by this ID. Try typing <span className="font-mono">maya.lin</span> to see the taken state.
                </p>
              )}
            </div>

            {/* About / Bio */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="setup-about"
                  className="block text-sm font-medium text-slate-700 dark:text-slate-200"
                >
                  About / Bio
                </label>
                <span className="text-xs font-mono tabular-nums text-slate-400">
                  {about.length}/140
                </span>
              </div>
              <textarea
                id="setup-about"
                rows={2}
                maxLength={140}
                value={about}
                onChange={(e) => setAbout(e.target.value)}
                placeholder="Share a short line about yourself…"
                className="w-full px-4 py-3 rounded-2xl bg-[#F8FAFC] dark:bg-[#111827] border border-slate-200 dark:border-[#273449] text-sm text-slate-900 dark:text-slate-50 placeholder:text-slate-400 focus:border-[#16A6A1] focus:outline-none resize-none"
              />
              <div className="mt-2 flex flex-wrap gap-1.5">
                {QUICK_BIOS.map((bio) => (
                  <button
                    key={bio}
                    type="button"
                    onClick={() => setAbout(bio)}
                    className="px-2.5 py-1 rounded-lg text-xs text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-[#1F2B3F] hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors cursor-pointer"
                  >
                    {bio}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="submit"
              className="w-full min-h-[48px] px-6 py-3 rounded-2xl bg-[#16A6A1] hover:bg-[#128E8A] text-white font-semibold text-sm transition-colors cursor-pointer"
            >
              Finish & Start Messaging
            </button>
          </form>
        </motion.div>
      </main>
    </div>
  );
}
