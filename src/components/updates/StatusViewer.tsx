import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ChevronLeft,
  ChevronRight,
  Eye,
  Pause,
  Play,
  Trash2,
  Video as VideoIcon,
  X,
} from 'lucide-react';
import { useConnecta } from '../../context/ConnectaContext';
import type { StatusBgTone } from '../../types/connecta';
import { formatExpiryRemaining, formatRelativeTime } from '../../utils/format';
import { Avatar } from '../common/Avatar';

const BG_TONE_CLASSES: Record<StatusBgTone, string> = {
  teal: 'from-[#0E7471] via-[#16A6A1] to-[#0D9488]',
  midnight: 'from-[#0F172A] via-[#1E293B] to-[#0F172A]',
  forest: 'from-[#064E3B] via-[#047857] to-[#065F46]',
  dusk: 'from-[#1E3A5F] via-[#334155] to-[#1E293B]',
  plum: 'from-[#4C1D4F] via-[#6B2158] to-[#3B0764]',
  charcoal: 'from-[#18181B] via-[#27272A] to-[#18181B]',
};

export function StatusViewer() {
  const {
    statusViewerUserId,
    closeStatusViewer,
    activeStatuses,
    getUserById,
    markStatusViewed,
    deleteStatus,
    openConfirm,
  } = useConnecta();

  const items = useMemo(() => {
    if (!statusViewerUserId) return [];
    return activeStatuses
      .filter((s) => s.userId === statusViewerUserId)
      .sort((a, b) => a.createdAt - b.createdAt);
  }, [activeStatuses, statusViewerUserId]);

  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    setIndex(0);
    setProgress(0);
    setPaused(false);
  }, [statusViewerUserId]);

  const current = items[index];
  const owner = statusViewerUserId ? getUserById(statusViewerUserId) : undefined;

  useEffect(() => {
    if (current && !current.viewedByMe) {
      markStatusViewed(current.id);
    }
  }, [current, markStatusViewed]);

  useEffect(() => {
    if (!statusViewerUserId || !current || paused) return;
    const durationMs = current.type === 'video' ? 7500 : 5200;
    const stepMs = 50;
    const delta = stepMs / durationMs;

    const timer = window.setInterval(() => {
      setProgress((prev) => {
        if (prev + delta >= 1) {
          if (index < items.length - 1) {
            setIndex((i) => i + 1);
            return 0;
          }
          closeStatusViewer();
          return 1;
        }
        return prev + delta;
      });
    }, stepMs);

    return () => window.clearInterval(timer);
  }, [statusViewerUserId, current, paused, index, items.length, closeStatusViewer]);

  useEffect(() => {
    if (!statusViewerUserId) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeStatusViewer();
      if (e.key === ' ') {
        e.preventDefault();
        setPaused((p) => !p);
      }
      if (e.key === 'ArrowRight') {
        if (index < items.length - 1) {
          setIndex((i) => i + 1);
          setProgress(0);
        } else {
          closeStatusViewer();
        }
      }
      if (e.key === 'ArrowLeft' && index > 0) {
        setIndex((i) => i - 1);
        setProgress(0);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [statusViewerUserId, index, items.length, closeStatusViewer]);

  if (!statusViewerUserId || !current || !owner) return null;

  const isOwn = statusViewerUserId === 'me';

  const goPrev = () => {
    if (index > 0) {
      setIndex((i) => i - 1);
      setProgress(0);
    } else {
      setProgress(0);
    }
  };

  const goNext = () => {
    if (index < items.length - 1) {
      setIndex((i) => i + 1);
      setProgress(0);
    } else {
      closeStatusViewer();
    }
  };

  const handleDelete = () => {
    setPaused(true);
    openConfirm({
      title: 'Delete this status update?',
      message: 'It will be removed immediately for all your contacts.',
      confirmLabel: 'Delete',
      destructive: true,
      onConfirm: () => {
        const targetId = current.id;
        deleteStatus(targetId);
        if (items.length <= 1) {
          closeStatusViewer();
        } else if (index >= items.length - 1) {
          setIndex(Math.max(0, index - 1));
          setProgress(0);
          setPaused(false);
        } else {
          setProgress(0);
          setPaused(false);
        }
      },
    });
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.18 }}
        className="fixed inset-0 z-[65] bg-slate-950 flex items-center justify-center"
      >
        {/* Desktop prev/next side controls */}
        <button
          type="button"
          onClick={goPrev}
          aria-label="Previous status"
          className="hidden md:flex absolute left-6 w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 text-white items-center justify-center transition-colors z-30 cursor-pointer"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>

        <button
          type="button"
          onClick={goNext}
          aria-label="Next status"
          className="hidden md:flex absolute right-6 w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 text-white items-center justify-center transition-colors z-30 cursor-pointer"
        >
          <ChevronRight className="w-6 h-6" />
        </button>

        {/* Vertical story viewport */}
        <div className="relative w-full h-full md:max-w-[440px] md:max-h-[88dvh] md:rounded-3xl overflow-hidden bg-slate-900 shadow-2xl flex flex-col">
          {/* Status Content Surface */}
          {current.type === 'text' ? (
            <div
              className={`absolute inset-0 bg-gradient-to-br ${
                BG_TONE_CLASSES[current.bgTone || 'teal']
              } flex items-center justify-center p-8 text-center`}
            >
              <p
                className={`text-white text-2xl sm:text-3xl leading-snug max-w-sm ${
                  current.fontStyle === 'mono'
                    ? 'font-mono text-xl sm:text-2xl'
                    : current.fontStyle === 'sans'
                    ? 'font-sans font-medium'
                    : 'font-display font-bold tracking-tight'
                }`}
              >
                {current.content}
              </p>
            </div>
          ) : (
            <div className="absolute inset-0 bg-slate-950">
              {current.mediaUrl && (
                <motion.img
                  key={current.id}
                  src={current.mediaUrl}
                  alt={current.content || 'Status update'}
                  referrerPolicy="no-referrer"
                  initial={{ scale: current.type === 'video' ? 1.06 : 1 }}
                  animate={{ scale: 1 }}
                  transition={{ duration: 6, ease: 'linear' }}
                  className="w-full h-full object-cover"
                />
              )}
              {/* Measured top & bottom scrims for WCAG contrast */}
              <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-black/75 via-black/35 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-black/85 via-black/45 to-transparent" />
            </div>
          )}

          {/* Tap hit zones for mobile previous/next */}
          <div className="absolute inset-0 z-10 grid grid-cols-3">
            <button
              type="button"
              onClick={goPrev}
              aria-label="Previous status"
              className="h-full w-full cursor-pointer"
            />
            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              aria-label={paused ? 'Resume status' : 'Pause status'}
              className="h-full w-full cursor-pointer"
            />
            <button
              type="button"
              onClick={goNext}
              aria-label="Next status"
              className="h-full w-full cursor-pointer"
            />
          </div>

          {/* Top progress bars & header */}
          <div className="relative z-20 px-4 pt-4">
            <div className="flex items-center gap-1.5 mb-3">
              {items.map((item, i) => (
                <div
                  key={item.id}
                  className="h-1 flex-1 rounded-full bg-white/30 overflow-hidden"
                >
                  <div
                    className="h-full bg-white rounded-full transition-[width] duration-75 ease-linear"
                    style={{
                      width:
                        i < index
                          ? '100%'
                          : i === index
                          ? `${Math.round(progress * 100)}%`
                          : '0%',
                    }}
                  />
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <Avatar
                  name={owner.fullName}
                  src={owner.avatarUrl}
                  tone={owner.avatarTone}
                  size="sm"
                />
                <div className="min-w-0 text-white">
                  <p className="text-sm font-semibold truncate leading-tight">
                    {isOwn ? 'My status' : owner.fullName}
                  </p>
                  <p className="text-[11px] text-white/80 mt-0.5 flex items-center gap-1.5 truncate">
                    <span>{formatRelativeTime(current.createdAt)}</span>
                    <span aria-hidden="true">·</span>
                    <span>{formatExpiryRemaining(current.expiresAt)}</span>
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => setPaused((p) => !p)}
                  aria-label={paused ? 'Resume' : 'Pause'}
                  className="min-h-[40px] min-w-[40px] rounded-full text-white/90 hover:bg-white/15 inline-flex items-center justify-center cursor-pointer"
                >
                  {paused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
                </button>
                {isOwn && (
                  <button
                    type="button"
                    onClick={handleDelete}
                    aria-label="Delete status"
                    className="min-h-[40px] min-w-[40px] rounded-full text-white/90 hover:bg-rose-500/30 inline-flex items-center justify-center cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={closeStatusViewer}
                  aria-label="Close status viewer"
                  className="min-h-[40px] min-w-[40px] rounded-full text-white/90 hover:bg-white/15 inline-flex items-center justify-center cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>

          <div className="flex-1" />

          {/* Bottom caption & metadata */}
          <div className="relative z-20 px-5 pb-6 text-center text-white space-y-2">
            {current.type === 'video' && (
              <p className="inline-flex items-center gap-1.5 text-xs text-white/80">
                <VideoIcon className="w-3.5 h-3.5" />
                <span>Video clip preview · {paused ? 'Paused' : 'Playing'}</span>
              </p>
            )}
            {current.type !== 'text' && current.content && (
              <p className="text-sm sm:text-[15px] leading-relaxed font-medium text-white drop-shadow-xs">
                {current.content}
              </p>
            )}
            {isOwn && (
              <p className="inline-flex items-center gap-1.5 text-xs text-white/75 pt-1 tabular-nums">
                <Eye className="w-3.5 h-3.5" />
                <span>{current.viewCount ?? 0} views</span>
              </p>
            )}
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
