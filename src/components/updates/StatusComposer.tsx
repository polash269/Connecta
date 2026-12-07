import React, { useRef, useState } from 'react';
import {
  ArrowLeft,
  Camera,
  Clock,
  SendHorizontal,
  Type,
  Upload,
  Video,
} from 'lucide-react';
import { useConnecta } from '../../context/ConnectaContext';
import { ASSETS } from '../../data/mockSeed';
import type { StatusBgTone, StatusType } from '../../types/connecta';

const BG_OPTIONS: { id: StatusBgTone; label: string; gradient: string; swatch: string }[] = [
  { id: 'teal', label: 'Teal', gradient: 'from-[#0E7471] via-[#16A6A1] to-[#0D9488]', swatch: 'bg-[#16A6A1]' },
  { id: 'midnight', label: 'Midnight', gradient: 'from-[#0F172A] via-[#1E293B] to-[#0F172A]', swatch: 'bg-slate-800' },
  { id: 'forest', label: 'Forest', gradient: 'from-[#064E3B] via-[#047857] to-[#065F46]', swatch: 'bg-emerald-700' },
  { id: 'dusk', label: 'Dusk', gradient: 'from-[#1E3A5F] via-[#334155] to-[#1E293B]', swatch: 'bg-sky-900' },
  { id: 'plum', label: 'Plum', gradient: 'from-[#4C1D4F] via-[#6B2158] to-[#3B0764]', swatch: 'bg-fuchsia-900' },
  { id: 'charcoal', label: 'Charcoal', gradient: 'from-[#18181B] via-[#27272A] to-[#18181B]', swatch: 'bg-zinc-800' },
];

const SAMPLE_MEDIA = [
  { label: 'Mountain sunrise', url: ASSETS.statusMountain },
  { label: 'Morning coffee desk', url: ASSETS.statusCafe },
];

interface StatusComposerProps {
  initialType?: StatusType;
  onClose: () => void;
}

export function StatusComposer({ initialType = 'text', onClose }: StatusComposerProps) {
  const { createStatus, showToast } = useConnecta();
  const [mode, setMode] = useState<StatusType>(initialType);
  const [textBody, setTextBody] = useState('');
  const [caption, setCaption] = useState('');
  const [bgTone, setBgTone] = useState<StatusBgTone>('teal');
  const [fontStyle, setFontStyle] = useState<'display' | 'sans' | 'mono'>('display');
  const [mediaUrl, setMediaUrl] = useState<string>(ASSETS.statusMountain);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const selectedBg = BG_OPTIONS.find((b) => b.id === bgTone) || BG_OPTIONS[0];

  const handleFilePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (mode === 'photo' && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') setMediaUrl(reader.result);
      };
      reader.readAsDataURL(file);
    } else if (mode === 'video' && file.type.startsWith('video/')) {
      setMediaUrl(ASSETS.statusMountain);
      showToast(`Selected video clip: ${file.name}`, 'info');
    } else {
      showToast(`Choose a valid ${mode} file.`, 'error');
    }
  };

  const handlePublish = () => {
    if (mode === 'text') {
      if (!textBody.trim()) {
        showToast('Write a message before posting your status.', 'error');
        return;
      }
      createStatus({
        type: 'text',
        content: textBody,
        bgTone,
        fontStyle,
      });
      return;
    }

    createStatus({
      type: mode,
      content: caption || (mode === 'video' ? 'Shared a video update' : ''),
      mediaUrl,
      durationSec: mode === 'video' ? 12 : undefined,
    });
  };

  return (
    <div className="flex flex-col h-full bg-[#F8FAFC] dark:bg-[#111827]">
      <header className="h-16 shrink-0 px-4 sm:px-6 bg-white dark:bg-[#182234] border-b border-slate-200/80 dark:border-[#273449] flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onClose}
            aria-label="Back to updates"
            className="min-h-[44px] min-w-[44px] -ml-1 inline-flex items-center justify-center rounded-xl text-slate-600 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#1F2B3F] cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-50">
            Create Status Update
          </h2>
        </div>

        {/* Mode selector buttons */}
        <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-[#111827]">
          {(
            [
              { id: 'text', label: 'Text', Icon: Type },
              { id: 'photo', label: 'Photo', Icon: Camera },
              { id: 'video', label: 'Video', Icon: Video },
            ] as const
          ).map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setMode(id)}
              className={`min-h-[34px] px-2.5 sm:px-3 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                mode === id
                  ? 'bg-white dark:bg-[#182234] text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{label}</span>
            </button>
          ))}
        </div>
      </header>

      <div className="flex-1 overflow-y-auto connecta-scroll p-5 sm:p-8 flex flex-col items-center justify-center">
        <div className="w-full max-w-md space-y-5">
          {/* Interactive Preview Card */}
          {mode === 'text' ? (
            <div
              className={`w-full aspect-[4/5] max-h-[420px] rounded-3xl bg-gradient-to-br ${selectedBg.gradient} p-7 flex items-center justify-center shadow-lg`}
            >
              <textarea
                value={textBody}
                onChange={(e) => setTextBody(e.target.value)}
                maxLength={220}
                rows={4}
                placeholder="Type a status update…"
                className={`w-full bg-transparent text-center text-white placeholder:text-white/55 focus:outline-none resize-none leading-snug ${
                  fontStyle === 'mono'
                    ? 'font-mono text-xl'
                    : fontStyle === 'sans'
                    ? 'font-sans font-medium text-2xl'
                    : 'font-display font-bold text-2xl sm:text-3xl tracking-tight'
                }`}
              />
            </div>
          ) : (
            <div className="relative w-full aspect-[4/5] max-h-[420px] rounded-3xl overflow-hidden bg-slate-900 border border-slate-200 dark:border-[#273449] shadow-lg">
              <img
                src={mediaUrl}
                alt="Status media preview"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/80 via-black/35 to-transparent" />
              {mode === 'video' && (
                <span className="absolute top-4 left-4 text-xs font-mono tabular-nums text-white bg-black/50 backdrop-blur-xs px-2.5 py-1 rounded-lg">
                  00:12 clip
                </span>
              )}
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="absolute top-4 right-4 min-h-[38px] px-3 rounded-xl bg-black/55 hover:bg-black/75 text-white text-xs font-medium inline-flex items-center gap-1.5 backdrop-blur-xs transition-colors cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>Upload {mode}</span>
              </button>
              <input
                ref={fileRef}
                type="file"
                accept={mode === 'photo' ? 'image/*' : 'video/*'}
                onChange={handleFilePick}
                className="hidden"
              />
              {caption && (
                <p className="absolute bottom-4 inset-x-5 text-center text-sm font-medium text-white">
                  {caption}
                </p>
              )}
            </div>
          )}

          {/* Contextual Controls */}
          {mode === 'text' ? (
            <div className="rounded-2xl bg-white dark:bg-[#182234] border border-slate-200 dark:border-[#273449] p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
                  Background
                </span>
                <div className="flex items-center gap-2">
                  {BG_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setBgTone(opt.id)}
                      aria-label={`${opt.label} background`}
                      className={`w-6 h-6 rounded-full ${opt.swatch} transition-transform cursor-pointer ${
                        bgTone === opt.id
                          ? 'ring-2 ring-offset-2 ring-[#16A6A1] dark:ring-offset-[#182234] scale-110'
                          : 'opacity-75 hover:opacity-100'
                      }`}
                    />
                  ))}
                </div>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-[#273449]">
                <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
                  Type style
                </span>
                <div className="flex items-center gap-1">
                  {(
                    [
                      { id: 'display', label: 'Bold' },
                      { id: 'sans', label: 'Clean' },
                      { id: 'mono', label: 'Mono' },
                    ] as const
                  ).map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setFontStyle(f.id)}
                      className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                        fontStyle === f.id
                          ? 'bg-[#16A6A1] text-white'
                          : 'bg-slate-100 dark:bg-[#1F2B3F] text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                {SAMPLE_MEDIA.map((sample) => (
                  <button
                    key={sample.label}
                    type="button"
                    onClick={() => setMediaUrl(sample.url)}
                    className={`flex-1 min-h-[40px] px-3 py-2 rounded-xl text-xs font-medium border transition-colors cursor-pointer ${
                      mediaUrl === sample.url
                        ? 'border-[#16A6A1] bg-[#E6F6F5] dark:bg-[#16A6A1]/15 text-[#0E7471] dark:text-[#5EEAD4]'
                        : 'border-slate-200 dark:border-[#273449] bg-white dark:bg-[#182234] text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {sample.label}
                  </button>
                ))}
              </div>
              <input
                type="text"
                maxLength={140}
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                placeholder="Add a caption (optional)…"
                className="w-full min-h-[48px] px-4 rounded-2xl bg-white dark:bg-[#182234] border border-slate-200 dark:border-[#273449] text-sm text-slate-900 dark:text-slate-50 placeholder:text-slate-400 focus:border-[#16A6A1] focus:outline-none"
              />
            </div>
          )}

          {/* Publish CTA & 24h note */}
          <div className="flex items-center justify-between gap-4 pt-1">
            <span className="inline-flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
              <Clock className="w-3.5 h-3.5" />
              <span>Visible for 24 hours</span>
            </span>
            <button
              type="button"
              onClick={handlePublish}
              className="min-h-[46px] px-6 py-2.5 rounded-2xl bg-[#16A6A1] hover:bg-[#128E8A] text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Share Status</span>
              <SendHorizontal className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
