import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Camera,
  CameraOff,
  Mic,
  MicOff,
  PhoneOff,
  RefreshCw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useConnecta } from '../../context/ConnectaContext';
import { ASSETS } from '../../data/mockSeed';
import { formatDuration } from '../../utils/format';
import { Avatar } from '../common/Avatar';

export function CallOverlay() {
  const {
    activeCall,
    currentUser,
    getUserById,
    toggleCallMute,
    toggleCallSpeaker,
    toggleCallCamera,
    switchCallCamera,
    endCall,
  } = useConnecta();

  const [elapsedSec, setElapsedSec] = useState(0);

  useEffect(() => {
    if (!activeCall || activeCall.stage !== 'connected' || !activeCall.connectedAt) {
      setElapsedSec(0);
      return;
    }
    const update = () => {
      setElapsedSec(Math.max(0, Math.floor((Date.now() - activeCall.connectedAt!) / 1000)));
    };
    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, [activeCall]);

  if (!activeCall) return null;

  const contact = getUserById(activeCall.contactId);
  if (!contact) return null;

  const statusText =
    activeCall.stage === 'calling'
      ? 'Calling…'
      : activeCall.stage === 'ringing'
      ? 'Ringing…'
      : formatDuration(elapsedSec);

  const isAudio = activeCall.kind === 'audio';
  const isRinging = activeCall.stage === 'calling' || activeCall.stage === 'ringing';

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, scale: 1.02 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.98 }}
        transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
        role="dialog"
        aria-modal="true"
        aria-label={`${isAudio ? 'Audio' : 'Video'} call with ${contact.fullName}`}
        className="fixed inset-0 z-[80] flex flex-col justify-between overflow-hidden bg-[#0F172A] text-white select-none"
      >
        {isAudio ? (
          /* ================= AUDIO CALL SCREEN ================= */
          <>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_38%,rgba(22,166,161,0.32),rgba(17,24,39,0.96)_66%)]"
            />

            {/* Top call label */}
            <header className="relative z-10 px-6 pt-10 sm:pt-12 text-center">
              <p className="text-xs font-medium tracking-wide text-[#5EEAD4]">
                CONNECTA Audio Call · Simulated
              </p>
            </header>

            {/* Contact avatar & live status */}
            <div className="relative z-10 flex flex-col items-center text-center px-6">
              <div className="relative flex items-center justify-center">
                {isRinging && (
                  <>
                    <motion.span
                      animate={{ scale: [1, 1.45], opacity: [0.42, 0] }}
                      transition={{ duration: 1.8, repeat: Infinity, ease: 'easeOut' }}
                      className="absolute w-32 h-32 rounded-full border border-[#16A6A1]"
                    />
                    <motion.span
                      animate={{ scale: [1, 1.75], opacity: [0.28, 0] }}
                      transition={{
                        duration: 1.8,
                        delay: 0.55,
                        repeat: Infinity,
                        ease: 'easeOut',
                      }}
                      className="absolute w-32 h-32 rounded-full border border-[#5EEAD4]"
                    />
                  </>
                )}
                <div className="rounded-full p-1.5 bg-white/10 ring-1 ring-white/20 shadow-2xl">
                  <Avatar
                    name={contact.fullName}
                    src={contact.avatarUrl}
                    tone={contact.avatarTone}
                    size="2xl"
                  />
                </div>
              </div>

              <h1 className="mt-7 text-3xl sm:text-4xl font-bold tracking-tight text-white">
                {contact.fullName}
              </h1>
              <p className="mt-1 text-sm font-mono text-slate-300">
                @{contact.connectaId}
              </p>
              <p className="mt-4 text-base font-mono tabular-nums font-medium text-[#5EEAD4]">
                {statusText}
              </p>
              {activeCall.isMuted && (
                <p className="mt-2 text-xs text-amber-300">Microphone muted</p>
              )}
            </div>

            {/* Bottom Audio Controls */}
            <footer className="relative z-10 px-6 pb-12 sm:pb-14 pb-safe flex items-center justify-center">
              <div className="flex items-center gap-6 sm:gap-8 rounded-3xl bg-white/10 backdrop-blur-md border border-white/15 px-7 py-4">
                <button
                  type="button"
                  onClick={toggleCallMute}
                  aria-label={activeCall.isMuted ? 'Unmute microphone' : 'Mute microphone'}
                  className="flex flex-col items-center gap-1.5 cursor-pointer"
                >
                  <span
                    className={`w-14 h-14 rounded-full flex items-center justify-center transition-colors ${
                      activeCall.isMuted
                        ? 'bg-white text-slate-900'
                        : 'bg-white/15 hover:bg-white/25 text-white'
                    }`}
                  >
                    {activeCall.isMuted ? (
                      <MicOff className="w-6 h-6" />
                    ) : (
                      <Mic className="w-6 h-6" />
                    )}
                  </span>
                  <span className="text-[11px] font-medium text-white/85">
                    {activeCall.isMuted ? 'Unmute' : 'Mute'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={toggleCallSpeaker}
                  aria-label={activeCall.isSpeakerOn ? 'Turn speaker off' : 'Turn speaker on'}
                  className="flex flex-col items-center gap-1.5 cursor-pointer"
                >
                  <span
                    className={`w-14 h-14 rounded-full flex items-center justify-center transition-colors ${
                      activeCall.isSpeakerOn
                        ? 'bg-[#16A6A1] text-white'
                        : 'bg-white/15 hover:bg-white/25 text-white'
                    }`}
                  >
                    {activeCall.isSpeakerOn ? (
                      <Volume2 className="w-6 h-6" />
                    ) : (
                      <VolumeX className="w-6 h-6" />
                    )}
                  </span>
                  <span className="text-[11px] font-medium text-white/85">Speaker</span>
                </button>

                <button
                  type="button"
                  onClick={endCall}
                  aria-label="End audio call"
                  className="flex flex-col items-center gap-1.5 cursor-pointer"
                >
                  <span className="w-14 h-14 rounded-full bg-rose-600 hover:bg-rose-700 active:scale-95 text-white flex items-center justify-center shadow-lg transition-all">
                    <PhoneOff className="w-6 h-6" />
                  </span>
                  <span className="text-[11px] font-medium text-white/85">End</span>
                </button>
              </div>
            </footer>
          </>
        ) : (
          /* ================= VIDEO CALL SCREEN ================= */
          <>
            {/* Remote full-screen video placeholder backdrop */}
            <div className="absolute inset-0 bg-slate-950">
              {contact.avatarUrl ? (
                <motion.img
                  src={contact.avatarUrl}
                  alt={`Remote video feed of ${contact.fullName}`}
                  referrerPolicy="no-referrer"
                  animate={{ scale: activeCall.stage === 'connected' ? [1.02, 1.05, 1.02] : 1.08 }}
                  transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
                  className={`w-full h-full object-cover transition-[filter] duration-500 ${
                    isRinging ? 'blur-md brightness-75' : 'brightness-90'
                  }`}
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-[#0F2C30] via-[#111827] to-[#1E293B] flex flex-col items-center justify-center">
                  <Avatar
                    name={contact.fullName}
                    tone={contact.avatarTone}
                    size="2xl"
                  />
                  <p className="mt-4 text-sm text-white/70">
                    Remote video placeholder ({activeCall.stage})
                  </p>
                </div>
              )}
              {/* Measured contrast scrims */}
              <div className="absolute inset-x-0 top-0 h-36 bg-gradient-to-b from-black/80 via-black/40 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-black/85 via-black/45 to-transparent" />
            </div>

            {/* Top bar: Remote caller info + timer */}
            <header className="relative z-20 px-6 pt-7 sm:pt-9 flex items-start justify-between gap-4">
              <div>
                <h1 className="text-xl sm:text-2xl font-bold text-white leading-tight drop-shadow-xs">
                  {contact.fullName}
                </h1>
                <p className="mt-1 text-xs sm:text-sm font-mono tabular-nums text-white/85 flex items-center gap-2">
                  <span>{statusText}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-sans text-white/70">
                    Video preview (simulated)
                  </span>
                </p>
              </div>
            </header>

            {/* Floating Local Video PiP Placeholder */}
            <motion.div
              drag
              dragConstraints={{ top: -200, left: -200, right: 0, bottom: 0 }}
              dragElastic={0.15}
              className="absolute right-4 sm:right-6 bottom-32 sm:bottom-36 z-20 w-28 sm:w-36 aspect-[3/4] rounded-2xl overflow-hidden bg-slate-900 border border-white/25 shadow-2xl cursor-grab active:cursor-grabbing"
            >
              {activeCall.isCameraOn ? (
                <div className="relative w-full h-full">
                  <img
                    src={
                      activeCall.cameraFacing === 'front'
                        ? currentUser.avatarUrl || ASSETS.statusCafe
                        : ASSETS.statusMountain
                    }
                    alt="Local video preview"
                    referrerPolicy="no-referrer"
                    className={`w-full h-full object-cover transition-transform duration-300 ${
                      activeCall.cameraFacing === 'front' ? '-scale-x-100' : ''
                    }`}
                  />
                  <div className="absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-black/75 to-transparent" />
                  <span className="absolute bottom-1.5 left-2 text-[10px] font-medium text-white/90">
                    You · {activeCall.cameraFacing === 'front' ? 'Front' : 'Rear'}
                  </span>
                </div>
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center bg-slate-800 text-slate-300 p-2 text-center">
                  <CameraOff className="w-5 h-5 mb-1.5 text-slate-400" />
                  <span className="text-[10px] font-medium">Camera off</span>
                </div>
              )}
            </motion.div>

            {/* Center calling overlay while ringing */}
            {isRinging && (
              <div className="relative z-10 flex flex-col items-center text-center px-6">
                <Avatar
                  name={contact.fullName}
                  src={contact.avatarUrl}
                  tone={contact.avatarTone}
                  size="xl"
                />
                <p className="mt-4 text-sm font-medium text-white/90">
                  Connecting video with {contact.fullName}…
                </p>
              </div>
            )}

            {/* Bottom Video Control Dock */}
            <footer className="relative z-20 px-4 pb-10 sm:pb-12 pb-safe flex items-center justify-center">
              <div className="flex items-center gap-4 sm:gap-6 rounded-3xl bg-black/50 backdrop-blur-md border border-white/15 px-5 sm:px-7 py-3.5">
                <button
                  type="button"
                  onClick={switchCallCamera}
                  disabled={!activeCall.isCameraOn}
                  aria-label="Switch camera"
                  className="flex flex-col items-center gap-1 disabled:opacity-40 cursor-pointer"
                >
                  <span className="w-12 h-12 sm:w-13 sm:h-13 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors">
                    <RefreshCw className="w-5 h-5" />
                  </span>
                  <span className="text-[10.5px] font-medium text-white/85">Switch</span>
                </button>

                <button
                  type="button"
                  onClick={toggleCallCamera}
                  aria-label={activeCall.isCameraOn ? 'Turn camera off' : 'Turn camera on'}
                  className="flex flex-col items-center gap-1 cursor-pointer"
                >
                  <span
                    className={`w-12 h-12 sm:w-13 sm:h-13 rounded-full flex items-center justify-center transition-colors ${
                      !activeCall.isCameraOn
                        ? 'bg-white text-slate-900'
                        : 'bg-white/15 hover:bg-white/25 text-white'
                    }`}
                  >
                    {activeCall.isCameraOn ? (
                      <Camera className="w-5 h-5" />
                    ) : (
                      <CameraOff className="w-5 h-5" />
                    )}
                  </span>
                  <span className="text-[10.5px] font-medium text-white/85">Camera</span>
                </button>

                <button
                  type="button"
                  onClick={toggleCallMute}
                  aria-label={activeCall.isMuted ? 'Unmute microphone' : 'Mute microphone'}
                  className="flex flex-col items-center gap-1 cursor-pointer"
                >
                  <span
                    className={`w-12 h-12 sm:w-13 sm:h-13 rounded-full flex items-center justify-center transition-colors ${
                      activeCall.isMuted
                        ? 'bg-white text-slate-900'
                        : 'bg-white/15 hover:bg-white/25 text-white'
                    }`}
                  >
                    {activeCall.isMuted ? (
                      <MicOff className="w-5 h-5" />
                    ) : (
                      <Mic className="w-5 h-5" />
                    )}
                  </span>
                  <span className="text-[10.5px] font-medium text-white/85">
                    {activeCall.isMuted ? 'Unmute' : 'Mute'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={endCall}
                  aria-label="End video call"
                  className="flex flex-col items-center gap-1 cursor-pointer"
                >
                  <span className="w-12 h-12 sm:w-13 sm:h-13 rounded-full bg-rose-600 hover:bg-rose-700 active:scale-95 text-white flex items-center justify-center shadow-lg transition-all">
                    <PhoneOff className="w-5 h-5" />
                  </span>
                  <span className="text-[10.5px] font-medium text-white/85">End</span>
                </button>
              </div>
            </footer>
          </>
        )}
      </motion.div>
    </AnimatePresence>
  );
}
