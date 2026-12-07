import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  Ban,
  Check,
  CornerUpLeft,
  Download,
  FileText,
  Forward,
  Image as ImageIcon,
  Info,
  Mic,
  MoreVertical,
  Paperclip,
  Pause,
  Pencil,
  Phone,
  Play,
  SendHorizontal,
  ShieldCheck,
  Smile,
  Square,
  Trash2,
  Video,
  X,
} from 'lucide-react';
import { useConnecta } from '../../context/ConnectaContext';
import { ASSETS } from '../../data/mockSeed';
import type { Message } from '../../types/connecta';
import {
  formatBytes,
  formatDateDivider,
  formatDuration,
  formatMessageTime,
} from '../../utils/format';
import { Avatar } from '../common/Avatar';
import { MessageTicks } from '../common/MessageTicks';

// Strictly emoji picker — NO GIF search per specification
const EMOJI_GROUPS: { label: string; items: string[] }[] = [
  {
    label: 'Recent',
    items: ['😊', '👋', '👍', '❤️', '😂', '🎉', '🙏', '✨', '☕', '🌿', '🔥', '🙌'],
  },
  {
    label: 'Faces',
    items: ['😄', '😁', '😌', '🥰', '😎', '🤔', '😅', '🤗', '😮', '🥹', '😴', '🤝'],
  },
  {
    label: 'Objects',
    items: ['📷', '🎧', '📍', '📝', '💼', '🗓️', '🏡', '🚆', '⛰️', '🌤️', '🍵', '🎵'],
  },
];

interface VoiceBubbleProps {
  durationSec: number;
  waveform: number[];
  isOwn: boolean;
}

function VoiceBubble({ durationSec, waveform, isOwn }: VoiceBubbleProps) {
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!playing) return;
    const totalMs = Math.max(2500, Math.min(durationSec * 1000, 12000));
    const stepMs = 80;
    const increment = stepMs / totalMs;
    const timer = window.setInterval(() => {
      setProgress((prev) => {
        if (prev + increment >= 1) {
          setPlaying(false);
          return 0;
        }
        return prev + increment;
      });
    }, stepMs);
    return () => window.clearInterval(timer);
  }, [playing, durationSec]);

  const bars = waveform.length > 0 ? waveform : [32, 56, 74, 48, 86, 60, 44, 72, 50, 38, 66, 82, 54, 40, 62, 46];
  const currentSec = playing ? Math.round(progress * durationSec) : durationSec;

  return (
    <div className="flex items-center gap-3 min-w-[210px] sm:min-w-[240px] py-0.5">
      <button
        type="button"
        onClick={() => setPlaying((p) => !p)}
        aria-label={playing ? 'Pause voice message' : 'Play voice message'}
        className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
          isOwn
            ? 'bg-white/20 hover:bg-white/30 text-white'
            : 'bg-[#16A6A1] hover:bg-[#128E8A] text-white'
        }`}
      >
        {playing ? (
          <Pause className="w-4 h-4 fill-current" />
        ) : (
          <Play className="w-4 h-4 fill-current ml-0.5" />
        )}
      </button>

      <div className="flex-1 flex flex-col gap-1">
        <div className="flex items-center gap-[3px] h-7" aria-hidden="true">
          {bars.map((amp, idx) => {
            const ratio = idx / bars.length;
            const active = ratio <= progress && (playing || progress > 0);
            return (
              <span
                key={idx}
                style={{ height: `${Math.max(20, Math.min(100, amp))}%` }}
                className={`flex-1 rounded-full transition-colors ${
                  isOwn
                    ? active
                      ? 'bg-white'
                      : 'bg-white/45'
                    : active
                    ? 'bg-[#16A6A1]'
                    : 'bg-slate-300 dark:bg-slate-600'
                }`}
              />
            );
          })}
        </div>
        <span
          className={`text-[11px] font-mono tabular-nums ${
            isOwn ? 'text-white/80' : 'text-slate-500 dark:text-slate-400'
          }`}
        >
          {formatDuration(currentSec)}
        </span>
      </div>
    </div>
  );
}

interface IndividualChatScreenProps {
  contactId: string;
  onBack: () => void;
}

export function IndividualChatScreen({ contactId, onBack }: IndividualChatScreenProps) {
  const {
    getUserById,
    getRelation,
    getConversationByContact,
    directory,
    relations,
    markConversationRead,
    sendMessage,
    editMessage,
    deleteMessage,
    forwardMessage,
    startCall,
    blockUser,
    unblockUser,
    openConfirm,
    showToast,
  } = useConnecta();

  const contact = getUserById(contactId);
  const conversation = getConversationByContact(contactId);
  const isBlocked = getRelation(contactId) === 'blocked';

  const [draft, setDraft] = useState('');
  const [replyTo, setReplyTo] = useState<Message | null>(null);
  const [editingMsg, setEditingMsg] = useState<Message | null>(null);
  const [selectedMsg, setSelectedMsg] = useState<Message | null>(null);
  const [forwardingMsg, setForwardingMsg] = useState<Message | null>(null);
  const [showEmoji, setShowEmoji] = useState(false);
  const [showAttach, setShowAttach] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [showContactInfo, setShowContactInfo] = useState(false);
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);

  // Voice recording simulation state
  const [isRecording, setIsRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [recordBars, setRecordBars] = useState<number[]>([]);

  const endRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);
  const imageInputRef = useRef<HTMLInputElement | null>(null);
  const videoInputRef = useRef<HTMLInputElement | null>(null);
  const docInputRef = useRef<HTMLInputElement | null>(null);

  const visibleMessages = useMemo(
    () => (conversation?.messages || []).filter((m) => !m.deletedForMe),
    [conversation?.messages]
  );

  // Reset transient panels when switching contacts
  useEffect(() => {
    setReplyTo(null);
    setEditingMsg(null);
    setSelectedMsg(null);
    setShowEmoji(false);
    setShowAttach(false);
    setShowMenu(false);
    setShowContactInfo(false);
    setIsRecording(false);
    setRecordSeconds(0);
    setDraft('');
    markConversationRead(contactId);
  }, [contactId, markConversationRead]);

  // Clear unread when new incoming auto-replies arrive while viewing this thread
  useEffect(() => {
    if (conversation && conversation.unreadCount > 0) {
      markConversationRead(contactId);
    }
  }, [contactId, conversation, markConversationRead]);

  // Scroll smoothly to bottom on new messages or typing
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [visibleMessages.length, conversation?.isTyping]);

  // Simulated voice recorder clock & waveform sampling
  useEffect(() => {
    if (!isRecording) return;
    const secTimer = window.setInterval(() => {
      setRecordSeconds((s) => s + 1);
    }, 1000);
    const barTimer = window.setInterval(() => {
      setRecordBars((prev) => [
        ...prev.slice(-23),
        Math.floor(24 + Math.random() * 72),
      ]);
    }, 180);
    return () => {
      window.clearInterval(secTimer);
      window.clearInterval(barTimer);
    };
  }, [isRecording]);

  const connectedForwardTargets = useMemo(
    () =>
      directory.filter(
        (u) => u.id !== contactId && relations[u.id] === 'connected'
      ),
    [contactId, directory, relations]
  );

  const sharedMediaCount = useMemo(
    () =>
      visibleMessages.filter(
        (m) => !m.deletedForEveryone && (m.type === 'image' || m.type === 'video' || m.type === 'document')
      ).length,
    [visibleMessages]
  );

  if (!contact) return null;

  const messageMap = new Map<string, Message>();
  visibleMessages.forEach((m) => messageMap.set(m.id, m));

  const handleSendText = () => {
    const trimmed = draft.trim();
    if (!trimmed) return;

    if (editingMsg) {
      editMessage(contactId, editingMsg.id, trimmed);
      setEditingMsg(null);
      setDraft('');
      return;
    }

    sendMessage(contactId, {
      type: 'text',
      text: trimmed,
      replyToId: replyTo?.id,
    });
    setDraft('');
    setReplyTo(null);
    setShowEmoji(false);
  };

  const handleComposerKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendText();
    }
  };

  const handleStartEdit = (msg: Message) => {
    if (msg.senderId !== 'me' || msg.type !== 'text' || msg.deletedForEveryone) return;
    setEditingMsg(msg);
    setReplyTo(null);
    setDraft(msg.text || '');
    setSelectedMsg(null);
    window.setTimeout(() => inputRef.current?.focus(), 40);
  };

  const handleStartReply = (msg: Message) => {
    if (msg.deletedForEveryone) return;
    setReplyTo(msg);
    setEditingMsg(null);
    setSelectedMsg(null);
    window.setTimeout(() => inputRef.current?.focus(), 40);
  };

  const handleDeleteRequest = (msg: Message, mode: 'me' | 'everyone') => {
    setSelectedMsg(null);
    if (mode === 'everyone') {
      openConfirm({
        title: 'Delete for everyone?',
        message: 'This message will be replaced with a deleted notice for both of you.',
        confirmLabel: 'Delete for everyone',
        destructive: true,
        onConfirm: () => deleteMessage(contactId, msg.id, 'everyone'),
      });
    } else {
      deleteMessage(contactId, msg.id, 'me');
    }
  };

  const handleFileUpload = (
    e: React.ChangeEvent<HTMLInputElement>,
    kind: 'image' | 'video' | 'document'
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setShowAttach(false);

    if (kind === 'image') {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          sendMessage(contactId, {
            type: 'image',
            mediaUrl: reader.result,
            mediaCaption: file.name,
            replyToId: replyTo?.id,
          });
          setReplyTo(null);
        }
      };
      reader.readAsDataURL(file);
      return;
    }

    if (kind === 'video') {
      const url = URL.createObjectURL(file);
      sendMessage(contactId, {
        type: 'video',
        mediaUrl: url,
        mediaCaption: file.name,
        fileSize: formatBytes(file.size),
        durationSec: 15,
        replyToId: replyTo?.id,
      });
      setReplyTo(null);
      return;
    }

    sendMessage(contactId, {
      type: 'document',
      fileName: file.name,
      fileSize: formatBytes(file.size),
      replyToId: replyTo?.id,
    });
    setReplyTo(null);
  };

  const handleSendSampleAttachment = (kind: 'image' | 'video' | 'document') => {
    setShowAttach(false);
    if (kind === 'image') {
      sendMessage(contactId, {
        type: 'image',
        mediaUrl: ASSETS.statusCafe,
        mediaCaption: 'Afternoon desk setup.',
        replyToId: replyTo?.id,
      });
    } else if (kind === 'video') {
      sendMessage(contactId, {
        type: 'video',
        mediaUrl: ASSETS.statusMountain,
        mediaCaption: 'Sunrise ridge walk clip',
        durationSec: 14,
        fileSize: '8.2 MB',
        replyToId: replyTo?.id,
      });
    } else {
      sendMessage(contactId, {
        type: 'document',
        fileName: 'Weekend-Itinerary.pdf',
        fileSize: '1.1 MB',
        replyToId: replyTo?.id,
      });
    }
    setReplyTo(null);
  };

  const handleStartRecording = () => {
    setShowEmoji(false);
    setShowAttach(false);
    setRecordSeconds(0);
    setRecordBars([28, 42, 58, 36]);
    setIsRecording(true);
  };

  const handleFinishRecording = (send: boolean) => {
    const duration = Math.max(1, recordSeconds);
    const wave =
      recordBars.length >= 12
        ? recordBars.slice(-24)
        : [30, 52, 68, 44, 78, 62, 48, 86, 54, 38, 66, 74, 52, 40, 60, 34];
    setIsRecording(false);
    setRecordSeconds(0);
    setRecordBars([]);
    if (send) {
      sendMessage(contactId, {
        type: 'voice',
        durationSec: duration,
        waveform: wave,
        replyToId: replyTo?.id,
      });
      setReplyTo(null);
    }
  };

  const handleBlockToggle = () => {
    setShowMenu(false);
    if (isBlocked) {
      unblockUser(contact.id);
    } else {
      openConfirm({
        title: `Block ${contact.fullName}?`,
        message:
          'Blocked contacts will no longer be able to send you messages or start calls until you unblock them in Privacy Settings.',
        confirmLabel: 'Block User',
        destructive: true,
        onConfirm: () => blockUser(contact.id),
      });
    }
  };

  const statusLine = isBlocked
    ? 'Blocked'
    : conversation?.isTyping
    ? 'Typing…'
    : contact.isOnline
    ? 'Online'
    : contact.lastSeenText;

  return (
    <div className="relative flex flex-col h-full w-full bg-[#F8FAFC] dark:bg-[#111827] overflow-hidden">
      {/* Chat Header */}
      <header className="h-16 shrink-0 px-3 sm:px-5 bg-white dark:bg-[#182234] border-b border-slate-200/80 dark:border-[#273449] flex items-center justify-between gap-2 z-20">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <button
            type="button"
            onClick={onBack}
            aria-label="Back to chats"
            className="md:hidden min-h-[44px] min-w-[44px] -ml-1 inline-flex items-center justify-center rounded-xl text-slate-600 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#1F2B3F] cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={() => setShowContactInfo(true)}
            className="flex items-center gap-3 min-w-0 py-1 pr-2 rounded-xl hover:bg-slate-100/70 dark:hover:bg-[#1F2B3F]/70 transition-colors text-left cursor-pointer"
          >
            <Avatar
              name={contact.fullName}
              src={contact.avatarUrl}
              tone={contact.avatarTone}
              size="sm"
              isOnline={!isBlocked && contact.isOnline}
            />
            <div className="min-w-0">
              <h2 className="text-[15px] font-semibold text-slate-900 dark:text-slate-50 truncate leading-tight">
                {contact.fullName}
              </h2>
              <p
                className={`text-xs truncate leading-tight mt-0.5 ${
                  isBlocked
                    ? 'text-rose-600 dark:text-rose-400 font-medium'
                    : conversation?.isTyping || contact.isOnline
                    ? 'text-[#0E7471] dark:text-[#5EEAD4] font-medium'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                {statusLine}
              </p>
            </div>
          </button>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => startCall(contact.id, 'audio')}
            disabled={isBlocked}
            aria-label={`Audio call ${contact.fullName}`}
            title="Audio call"
            className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl text-slate-600 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#1F2B3F] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            <Phone className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => startCall(contact.id, 'video')}
            disabled={isBlocked}
            aria-label={`Video call ${contact.fullName}`}
            title="Video call"
            className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl text-slate-600 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#1F2B3F] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            <Video className="w-5 h-5" />
          </button>
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowMenu((v) => !v)}
              aria-label="Conversation options"
              aria-expanded={showMenu}
              className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl text-slate-600 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#1F2B3F] transition-colors cursor-pointer"
            >
              <MoreVertical className="w-5 h-5" />
            </button>

            <AnimatePresence>
              {showMenu && (
                <>
                  <div
                    onClick={() => setShowMenu(false)}
                    className="fixed inset-0 z-30"
                  />
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95, y: -4 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.96, y: -4 }}
                    transition={{ duration: 0.14 }}
                    className="absolute right-0 mt-1.5 w-48 rounded-2xl bg-white dark:bg-[#182234] border border-slate-200 dark:border-[#273449] shadow-xl py-1.5 z-40"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setShowMenu(false);
                        setShowContactInfo(true);
                      }}
                      className="w-full min-h-[42px] px-4 flex items-center gap-2.5 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#1F2B3F] cursor-pointer"
                    >
                      <Info className="w-4 h-4 text-slate-400" />
                      <span>Contact info</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleBlockToggle}
                      className={`w-full min-h-[42px] px-4 flex items-center gap-2.5 text-sm hover:bg-slate-100 dark:hover:bg-[#1F2B3F] cursor-pointer ${
                        isBlocked
                          ? 'text-[#0E7471] dark:text-[#5EEAD4]'
                          : 'text-rose-600 dark:text-rose-400'
                      }`}
                    >
                      {isBlocked ? (
                        <ShieldCheck className="w-4 h-4" />
                      ) : (
                        <Ban className="w-4 h-4" />
                      )}
                      <span>{isBlocked ? 'Unblock contact' : 'Block contact'}</span>
                    </button>
                  </motion.div>
                </>
              )}
            </AnimatePresence>
          </div>
        </div>
      </header>

      {/* Scrollable Message Timeline */}
      <div
        onClick={() => {
          if (showEmoji) setShowEmoji(false);
          if (showAttach) setShowAttach(false);
        }}
        className="flex-1 overflow-y-auto connecta-scroll chat-canvas-pattern px-3 sm:px-6 lg:px-10 py-5"
      >
        <div className="max-w-3xl mx-auto space-y-2.5">
          {visibleMessages.length === 0 ? (
            <div className="py-20 text-center flex flex-col items-center">
              <Avatar
                name={contact.fullName}
                src={contact.avatarUrl}
                tone={contact.avatarTone}
                size="lg"
              />
              <p className="mt-3 text-base font-semibold text-slate-900 dark:text-slate-100">
                {contact.fullName}
              </p>
              <p className="text-xs font-mono text-slate-500 dark:text-slate-400 mt-0.5">
                @{contact.connectaId}
              </p>
              <p className="mt-3 text-sm text-slate-500 dark:text-slate-400 max-w-xs">
                Say hello to start your direct one-to-one conversation.
              </p>
            </div>
          ) : (
            visibleMessages.map((msg, idx) => {
              const prev = idx > 0 ? visibleMessages[idx - 1] : null;
              const currentDay = formatDateDivider(msg.timestamp);
              const prevDay = prev ? formatDateDivider(prev.timestamp) : null;
              const showDivider = currentDay !== prevDay;
              const isOwn = msg.senderId === 'me';
              const replied = msg.replyToId ? messageMap.get(msg.replyToId) : undefined;

              return (
                <React.Fragment key={msg.id}>
                  {showDivider && (
                    <div className="py-3 flex items-center justify-center gap-3">
                      <span className="h-px flex-1 max-w-[80px] bg-slate-200 dark:bg-[#273449]" />
                      <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                        {currentDay}
                      </span>
                      <span className="h-px flex-1 max-w-[80px] bg-slate-200 dark:bg-[#273449]" />
                    </div>
                  )}

                  <div
                    className={`group flex items-end gap-2 ${
                      isOwn ? 'justify-end' : 'justify-start'
                    }`}
                  >
                    {/* Desktop hover quick action menu (left of own message) */}
                    {isOwn && !msg.deletedForEveryone && (
                      <div className="hidden md:flex items-center gap-0.5 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity mb-1">
                        <button
                          type="button"
                          onClick={() => handleStartReply(msg)}
                          aria-label="Reply"
                          title="Reply"
                          className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-100 hover:bg-slate-200/70 dark:hover:bg-slate-800 cursor-pointer"
                        >
                          <CornerUpLeft className="w-3.5 h-3.5" />
                        </button>
                        {msg.type === 'text' && (
                          <button
                            type="button"
                            onClick={() => handleStartEdit(msg)}
                            aria-label="Edit message"
                            title="Edit"
                            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-100 hover:bg-slate-200/70 dark:hover:bg-slate-800 cursor-pointer"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setForwardingMsg(msg)}
                          aria-label="Forward message"
                          title="Forward"
                          className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-100 hover:bg-slate-200/70 dark:hover:bg-slate-800 cursor-pointer"
                        >
                          <Forward className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setSelectedMsg(msg)}
                          aria-label="More message actions"
                          title="Delete / More"
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-slate-200/70 dark:hover:bg-slate-800 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}

                    {/* Message Bubble */}
                    <motion.div
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                      onClick={() => {
                        if (!msg.deletedForEveryone && window.innerWidth < 768) {
                          setSelectedMsg(msg);
                        }
                      }}
                      onContextMenu={(e) => {
                        e.preventDefault();
                        setSelectedMsg(msg);
                      }}
                      className={`relative max-w-[84%] sm:max-w-[72%] rounded-[20px] px-3.5 py-2.5 text-[15px] leading-[1.48] ${
                        msg.deletedForEveryone
                          ? 'bg-slate-100 dark:bg-[#182234] text-slate-400 dark:text-slate-500 border border-slate-200/80 dark:border-[#273449] italic'
                          : isOwn
                          ? 'bg-[#16A6A1] text-white rounded-br-md shadow-xs'
                          : 'bg-white dark:bg-[#182234] text-slate-900 dark:text-slate-100 border border-slate-200/80 dark:border-[#273449] rounded-bl-md'
                      }`}
                    >
                      {/* Forwarded label */}
                      {msg.forwarded && !msg.deletedForEveryone && (
                        <div
                          className={`mb-1 flex items-center gap-1 text-[11px] italic ${
                            isOwn ? 'text-white/80' : 'text-slate-400 dark:text-slate-500'
                          }`}
                        >
                          <Forward className="w-3 h-3" />
                          <span>Forwarded</span>
                        </div>
                      )}

                      {/* Reply quote preview (subtle tinted surface — no thick left stripe) */}
                      {replied && !msg.deletedForEveryone && (
                        <div
                          className={`mb-2 rounded-xl px-2.5 py-1.5 text-xs ${
                            isOwn
                              ? 'bg-black/15 text-white/90'
                              : 'bg-slate-100 dark:bg-[#1F2B3F] text-slate-600 dark:text-slate-300'
                          }`}
                        >
                          <div className="flex items-center gap-1 font-semibold mb-0.5">
                            <CornerUpLeft className="w-3 h-3 shrink-0 opacity-75" />
                            <span>
                              {replied.senderId === 'me' ? 'You' : contact.fullName}
                            </span>
                          </div>
                          <p className="truncate opacity-90">
                            {replied.deletedForEveryone
                              ? 'Deleted message'
                              : replied.type === 'image'
                              ? replied.mediaCaption || 'Photo'
                              : replied.type === 'video'
                              ? replied.mediaCaption || 'Video'
                              : replied.type === 'voice'
                              ? `Voice message (${replied.durationSec || 12}s)`
                              : replied.type === 'document'
                              ? replied.fileName || 'Document'
                              : replied.text}
                          </p>
                        </div>
                      )}

                      {/* Message body by type */}
                      {msg.deletedForEveryone ? (
                        <span className="text-sm">This message was deleted</span>
                      ) : msg.type === 'image' ? (
                        <div className="space-y-1.5">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              if (msg.mediaUrl) setLightboxUrl(msg.mediaUrl);
                            }}
                            className="block rounded-xl overflow-hidden bg-slate-200 dark:bg-slate-800 max-w-[300px] cursor-pointer"
                          >
                            <img
                              src={msg.mediaUrl}
                              alt={msg.mediaCaption || 'Shared image'}
                              referrerPolicy="no-referrer"
                              className="w-full h-auto max-h-64 object-cover hover:scale-[1.01] transition-transform"
                            />
                          </button>
                          {msg.mediaCaption && (
                            <p className="text-sm">{msg.mediaCaption}</p>
                          )}
                        </div>
                      ) : msg.type === 'video' ? (
                        <div className="space-y-1.5">
                          <div className="relative rounded-xl overflow-hidden bg-slate-900 max-w-[300px] aspect-[16/10] flex items-center justify-center">
                            {msg.mediaUrl && (
                              <img
                                src={msg.mediaUrl}
                                alt={msg.mediaCaption || 'Video preview'}
                                referrerPolicy="no-referrer"
                                className="w-full h-full object-cover opacity-80"
                              />
                            )}
                            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent flex items-center justify-center">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  showToast('Video playback preview simulated', 'info');
                                }}
                                aria-label="Play video attachment"
                                className="w-11 h-11 rounded-full bg-white/90 text-slate-900 flex items-center justify-center shadow-md hover:scale-105 transition-transform cursor-pointer"
                              >
                                <Play className="w-5 h-5 fill-current ml-0.5" />
                              </button>
                            </div>
                            <span className="absolute bottom-2 left-2.5 text-[11px] font-mono tabular-nums text-white/95">
                              {formatDuration(msg.durationSec || 12)}
                              {msg.fileSize ? ` · ${msg.fileSize}` : ''}
                            </span>
                          </div>
                          {msg.mediaCaption && (
                            <p className="text-sm">{msg.mediaCaption}</p>
                          )}
                        </div>
                      ) : msg.type === 'document' ? (
                        <div className="space-y-1.5">
                          <div
                            className={`flex items-center gap-3 rounded-xl px-3 py-2.5 ${
                              isOwn
                                ? 'bg-black/14'
                                : 'bg-slate-100 dark:bg-[#1F2B3F]'
                            }`}
                          >
                            <div
                              className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                                isOwn
                                  ? 'bg-white/20 text-white'
                                  : 'bg-[#16A6A1]/15 text-[#0E7471] dark:text-[#5EEAD4]'
                              }`}
                            >
                              <FileText className="w-5 h-5" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-semibold truncate">
                                {msg.fileName || 'Document.pdf'}
                              </p>
                              <p
                                className={`text-xs font-mono tabular-nums ${
                                  isOwn ? 'text-white/75' : 'text-slate-500 dark:text-slate-400'
                                }`}
                              >
                                {msg.fileSize || '1.2 MB'}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                showToast(`Preview ready for ${msg.fileName || 'file'}`, 'info');
                              }}
                              aria-label={`Download ${msg.fileName || 'document'}`}
                              className={`p-2 rounded-lg shrink-0 cursor-pointer ${
                                isOwn
                                  ? 'hover:bg-white/15 text-white'
                                  : 'hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300'
                              }`}
                            >
                              <Download className="w-4 h-4" />
                            </button>
                          </div>
                          {msg.text && <p className="text-sm">{msg.text}</p>}
                        </div>
                      ) : msg.type === 'voice' ? (
                        <VoiceBubble
                          durationSec={msg.durationSec || 12}
                          waveform={msg.waveform || []}
                          isOwn={isOwn}
                        />
                      ) : (
                        <p className="whitespace-pre-wrap break-words">{msg.text}</p>
                      )}

                      {/* Unboxed inline metadata: Edited · Timestamp · Delivery Ticks */}
                      <div
                        className={`mt-1 flex items-center justify-end gap-1.5 text-[10.5px] font-mono tabular-nums ${
                          msg.deletedForEveryone
                            ? 'text-slate-400 dark:text-slate-500'
                            : isOwn
                            ? 'text-white/80'
                            : 'text-slate-400 dark:text-slate-500'
                        }`}
                      >
                        {msg.editedAt && !msg.deletedForEveryone && (
                          <>
                            <span className="font-sans">Edited</span>
                            <span aria-hidden="true">·</span>
                          </>
                        )}
                        <span>{formatMessageTime(msg.timestamp)}</span>
                        {isOwn && !msg.deletedForEveryone && (
                          <MessageTicks status={msg.status} onTealBubble />
                        )}
                      </div>
                    </motion.div>

                    {/* Desktop hover quick actions (right of incoming message) */}
                    {!isOwn && !msg.deletedForEveryone && (
                      <div className="hidden md:flex items-center gap-0.5 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity mb-1">
                        <button
                          type="button"
                          onClick={() => handleStartReply(msg)}
                          aria-label="Reply"
                          title="Reply"
                          className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-100 hover:bg-slate-200/70 dark:hover:bg-slate-800 cursor-pointer"
                        >
                          <CornerUpLeft className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setForwardingMsg(msg)}
                          aria-label="Forward message"
                          title="Forward"
                          className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-100 hover:bg-slate-200/70 dark:hover:bg-slate-800 cursor-pointer"
                        >
                          <Forward className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setSelectedMsg(msg)}
                          aria-label="More message actions"
                          title="Delete"
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-slate-200/70 dark:hover:bg-slate-800 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                </React.Fragment>
              );
            })
          )}

          {/* Live Typing Indicator Bubble */}
          <AnimatePresence>
            {conversation?.isTyping && !isBlocked && (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 4 }}
                className="flex items-center gap-2 justify-start pt-1"
              >
                <div
                  aria-label={`${contact.fullName} is typing`}
                  className="inline-flex items-center gap-1.5 px-4 py-3 rounded-[20px] rounded-bl-md bg-white dark:bg-[#182234] border border-slate-200/80 dark:border-[#273449]"
                >
                  {[0, 1, 2].map((i) => (
                    <motion.span
                      key={i}
                      animate={{ y: [0, -4, 0], opacity: [0.45, 1, 0.45] }}
                      transition={{
                        duration: 0.9,
                        repeat: Infinity,
                        delay: i * 0.16,
                      }}
                      className="w-1.5 h-1.5 rounded-full bg-slate-400 dark:bg-slate-400"
                    />
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div ref={endRef} className="h-1" />
        </div>
      </div>

      {/* Bottom Composer or Blocked Banner */}
      <div className="shrink-0 bg-white dark:bg-[#182234] border-t border-slate-200/80 dark:border-[#273449] pb-safe relative z-20">
        {/* Emoji Picker Popover (No GIFs) */}
        <AnimatePresence>
          {showEmoji && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              transition={{ duration: 0.15 }}
              className="absolute bottom-full left-3 sm:left-5 mb-2 w-[300px] sm:w-[330px] rounded-3xl bg-white dark:bg-[#182234] border border-slate-200 dark:border-[#273449] shadow-xl p-4 z-30"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Emoji
                </span>
                <button
                  type="button"
                  onClick={() => setShowEmoji(false)}
                  aria-label="Close emoji picker"
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-100 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="space-y-3 max-h-52 overflow-y-auto connecta-scroll">
                {EMOJI_GROUPS.map((group) => (
                  <div key={group.label}>
                    <p className="text-[11px] font-medium text-slate-400 dark:text-slate-500 mb-1.5">
                      {group.label}
                    </p>
                    <div className="grid grid-cols-6 gap-1">
                      {group.items.map((emoji) => (
                        <button
                          key={emoji}
                          type="button"
                          onClick={() => {
                            setDraft((prev) => prev + emoji);
                            inputRef.current?.focus();
                          }}
                          className="h-10 rounded-xl text-xl hover:bg-slate-100 dark:hover:bg-[#1F2B3F] flex items-center justify-center transition-transform active:scale-90 cursor-pointer"
                        >
                          {emoji}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Attachment Picker Sheet */}
        <AnimatePresence>
          {showAttach && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              transition={{ duration: 0.15 }}
              className="absolute bottom-full left-3 sm:left-5 right-3 sm:right-auto mb-2 sm:w-[340px] rounded-3xl bg-white dark:bg-[#182234] border border-slate-200 dark:border-[#273449] shadow-xl p-4 z-30"
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Attach file
                </span>
                <button
                  type="button"
                  onClick={() => setShowAttach(false)}
                  aria-label="Close attachment menu"
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-100 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => imageInputRef.current?.click()}
                  className="flex flex-col items-center gap-2 p-3 rounded-2xl bg-slate-50 dark:bg-[#1F2B3F] hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors cursor-pointer"
                >
                  <div className="w-10 h-10 rounded-full bg-[#16A6A1]/15 text-[#0E7471] dark:text-[#5EEAD4] flex items-center justify-center">
                    <ImageIcon className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-medium text-slate-700 dark:text-slate-200">
                    Photo
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => videoInputRef.current?.click()}
                  className="flex flex-col items-center gap-2 p-3 rounded-2xl bg-slate-50 dark:bg-[#1F2B3F] hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors cursor-pointer"
                >
                  <div className="w-10 h-10 rounded-full bg-indigo-500/15 text-indigo-600 dark:text-indigo-300 flex items-center justify-center">
                    <Video className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-medium text-slate-700 dark:text-slate-200">
                    Video
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => docInputRef.current?.click()}
                  className="flex flex-col items-center gap-2 p-3 rounded-2xl bg-slate-50 dark:bg-[#1F2B3F] hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors cursor-pointer"
                >
                  <div className="w-10 h-10 rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-300 flex items-center justify-center">
                    <FileText className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-medium text-slate-700 dark:text-slate-200">
                    Document
                  </span>
                </button>
              </div>
              <div className="mt-3 pt-3 border-t border-slate-100 dark:border-[#273449]">
                <p className="text-[11px] text-slate-400 dark:text-slate-500 mb-2">
                  Or send a sample attachment:
                </p>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleSendSampleAttachment('image')}
                    className="flex-1 py-1.5 px-2 rounded-lg text-xs font-medium bg-slate-100 dark:bg-[#1F2B3F] hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 whitespace-nowrap cursor-pointer"
                  >
                    Sample photo
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSendSampleAttachment('video')}
                    className="flex-1 py-1.5 px-2 rounded-lg text-xs font-medium bg-slate-100 dark:bg-[#1F2B3F] hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 whitespace-nowrap cursor-pointer"
                  >
                    Sample video
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSendSampleAttachment('document')}
                    className="flex-1 py-1.5 px-2 rounded-lg text-xs font-medium bg-slate-100 dark:bg-[#1F2B3F] hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 whitespace-nowrap cursor-pointer"
                  >
                    Sample PDF
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Hidden real file inputs */}
        <input
          ref={imageInputRef}
          type="file"
          accept="image/*"
          onChange={(e) => handleFileUpload(e, 'image')}
          className="hidden"
        />
        <input
          ref={videoInputRef}
          type="file"
          accept="video/*"
          onChange={(e) => handleFileUpload(e, 'video')}
          className="hidden"
        />
        <input
          ref={docInputRef}
          type="file"
          accept=".pdf,.doc,.docx,.txt,.csv,.xlsx,.ppt,.pptx,.zip"
          onChange={(e) => handleFileUpload(e, 'document')}
          className="hidden"
        />

        {/* Reply / Edit Context Strip */}
        {(replyTo || editingMsg) && !isBlocked && (
          <div className="px-4 py-2.5 bg-slate-50 dark:bg-[#1F2B3F]/80 border-b border-slate-200/70 dark:border-[#273449] flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              {editingMsg ? (
                <Pencil className="w-4 h-4 text-[#16A6A1] shrink-0" />
              ) : (
                <CornerUpLeft className="w-4 h-4 text-[#16A6A1] shrink-0" />
              )}
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[#0E7471] dark:text-[#5EEAD4]">
                  {editingMsg
                    ? 'Editing message'
                    : `Replying to ${
                        replyTo?.senderId === 'me' ? 'yourself' : contact.fullName
                      }`}
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-300 truncate">
                  {(editingMsg || replyTo)?.text ||
                    (editingMsg || replyTo)?.mediaCaption ||
                    (editingMsg || replyTo)?.fileName ||
                    'Media message'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setReplyTo(null);
                setEditingMsg(null);
                if (editingMsg) setDraft('');
              }}
              aria-label="Cancel reply or edit"
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-100 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {isBlocked ? (
          <div className="px-5 py-4 flex flex-col sm:flex-row items-center justify-between gap-3 bg-slate-50 dark:bg-[#1F2B3F]/50">
            <p className="text-sm text-slate-600 dark:text-slate-300 text-center sm:text-left">
              You blocked {contact.fullName}. Unblock to continue messaging or calling.
            </p>
            <button
              type="button"
              onClick={() => unblockUser(contact.id)}
              className="min-h-[40px] px-4 py-2 rounded-xl bg-[#16A6A1] hover:bg-[#128E8A] text-white text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
            >
              Unblock
            </button>
          </div>
        ) : isRecording ? (
          <div className="px-3 sm:px-5 py-2.5 flex items-center gap-3">
            <button
              type="button"
              onClick={() => handleFinishRecording(false)}
              aria-label="Cancel voice recording"
              className="min-h-[44px] min-w-[44px] rounded-xl text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 inline-flex items-center justify-center cursor-pointer"
            >
              <Trash2 className="w-5 h-5" />
            </button>
            <div className="flex-1 flex items-center gap-3 px-4 py-2.5 rounded-2xl bg-rose-50/70 dark:bg-rose-950/30 border border-rose-200/70 dark:border-rose-800/40">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-pulse shrink-0" />
              <span className="text-sm font-mono tabular-nums font-semibold text-rose-700 dark:text-rose-300 shrink-0">
                {formatDuration(recordSeconds)}
              </span>
              <div className="flex-1 flex items-center gap-1 h-5 overflow-hidden" aria-hidden="true">
                {recordBars.map((b, i) => (
                  <span
                    key={i}
                    style={{ height: `${b}%` }}
                    className="w-1 rounded-full bg-rose-400 dark:bg-rose-400/80 transition-all"
                  />
                ))}
              </div>
            </div>
            <button
              type="button"
              onClick={() => handleFinishRecording(true)}
              aria-label="Send voice message"
              className="min-h-[44px] min-w-[44px] rounded-2xl bg-[#16A6A1] hover:bg-[#128E8A] text-white inline-flex items-center justify-center shadow-sm cursor-pointer"
            >
              <SendHorizontal className="w-5 h-5" />
            </button>
          </div>
        ) : (
          <div className="px-2.5 sm:px-4 py-2.5 flex items-end gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => {
                setShowEmoji((v) => !v);
                setShowAttach(false);
              }}
              aria-label="Insert emoji"
              className={`min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl transition-colors cursor-pointer ${
                showEmoji
                  ? 'bg-[#E6F6F5] dark:bg-[#16A6A1]/20 text-[#0E7471] dark:text-[#5EEAD4]'
                  : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-[#1F2B3F]'
              }`}
            >
              <Smile className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={() => {
                setShowAttach((v) => !v);
                setShowEmoji(false);
              }}
              aria-label="Attach photo, video, or document"
              className={`min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl transition-colors cursor-pointer ${
                showAttach
                  ? 'bg-[#E6F6F5] dark:bg-[#16A6A1]/20 text-[#0E7471] dark:text-[#5EEAD4]'
                  : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-[#1F2B3F]'
              }`}
            >
              <Paperclip className="w-5 h-5" />
            </button>

            <div className="flex-1 min-w-0">
              <textarea
                ref={inputRef}
                rows={1}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={handleComposerKeyDown}
                placeholder={editingMsg ? 'Update message…' : 'Message'}
                className="w-full max-h-32 min-h-[44px] px-4 py-2.5 rounded-2xl bg-[#F1F5F9] dark:bg-[#111827] border border-transparent focus:border-[#16A6A1] text-sm text-slate-900 dark:text-slate-50 placeholder:text-slate-400 focus:outline-none resize-none leading-snug"
              />
            </div>

            {draft.trim().length > 0 ? (
              <button
                type="button"
                onClick={handleSendText}
                aria-label={editingMsg ? 'Save edited message' : 'Send message'}
                className="min-h-[44px] min-w-[44px] rounded-2xl bg-[#16A6A1] hover:bg-[#128E8A] active:scale-95 text-white inline-flex items-center justify-center transition-all cursor-pointer"
              >
                {editingMsg ? (
                  <Check className="w-5 h-5" />
                ) : (
                  <SendHorizontal className="w-5 h-5" />
                )}
              </button>
            ) : (
              <button
                type="button"
                onClick={handleStartRecording}
                aria-label="Record voice message"
                title="Record voice message"
                className="min-h-[44px] min-w-[44px] rounded-2xl bg-[#16A6A1] hover:bg-[#128E8A] active:scale-95 text-white inline-flex items-center justify-center transition-all cursor-pointer"
              >
                <Mic className="w-5 h-5" />
              </button>
            )}
          </div>
        )}
      </div>

      {/* Message Actions Bottom Sheet (mobile tap / desktop delete / context menu) */}
      <AnimatePresence>
        {selectedMsg && (
          <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedMsg(null)}
              className="absolute inset-0 bg-slate-950/50 backdrop-blur-xs"
            />
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 24 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              className="relative w-full sm:max-w-xs rounded-t-3xl sm:rounded-3xl bg-white dark:bg-[#182234] border border-slate-200 dark:border-[#273449] p-4 pb-safe shadow-2xl"
            >
              <div className="w-10 h-1.5 rounded-full bg-slate-200 dark:bg-slate-700 mx-auto mb-3 sm:hidden" />
              <p className="px-3 pb-2 text-xs text-slate-500 dark:text-slate-400 truncate border-b border-slate-100 dark:border-[#273449]">
                {selectedMsg.deletedForEveryone
                  ? 'Deleted message'
                  : selectedMsg.text || selectedMsg.mediaCaption || selectedMsg.fileName || 'Message options'}
              </p>
              <div className="mt-2 space-y-0.5">
                {!selectedMsg.deletedForEveryone && (
                  <>
                    <button
                      type="button"
                      onClick={() => handleStartReply(selectedMsg)}
                      className="w-full min-h-[46px] px-3 rounded-xl flex items-center gap-3 text-sm font-medium text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-[#1F2B3F] cursor-pointer"
                    >
                      <CornerUpLeft className="w-4 h-4 text-slate-500" />
                      <span>Reply</span>
                    </button>
                    {selectedMsg.senderId === 'me' && selectedMsg.type === 'text' && (
                      <button
                        type="button"
                        onClick={() => handleStartEdit(selectedMsg)}
                        className="w-full min-h-[46px] px-3 rounded-xl flex items-center gap-3 text-sm font-medium text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-[#1F2B3F] cursor-pointer"
                      >
                        <Pencil className="w-4 h-4 text-slate-500" />
                        <span>Edit message</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setForwardingMsg(selectedMsg);
                        setSelectedMsg(null);
                      }}
                      className="w-full min-h-[46px] px-3 rounded-xl flex items-center gap-3 text-sm font-medium text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-[#1F2B3F] cursor-pointer"
                    >
                      <Forward className="w-4 h-4 text-slate-500" />
                      <span>Forward</span>
                    </button>
                  </>
                )}
                <button
                  type="button"
                  onClick={() => handleDeleteRequest(selectedMsg, 'me')}
                  className="w-full min-h-[46px] px-3 rounded-xl flex items-center gap-3 text-sm font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>Delete for me</span>
                </button>
                {selectedMsg.senderId === 'me' && !selectedMsg.deletedForEveryone && (
                  <button
                    type="button"
                    onClick={() => handleDeleteRequest(selectedMsg, 'everyone')}
                    className="w-full min-h-[46px] px-3 rounded-xl flex items-center gap-3 text-sm font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
                  >
                    <Square className="w-4 h-4" />
                    <span>Delete for everyone</span>
                  </button>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Forward Message Modal */}
      <AnimatePresence>
        {forwardingMsg && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setForwardingMsg(null)}
              className="absolute inset-0 bg-slate-950/50 backdrop-blur-xs"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              className="relative w-full max-w-sm rounded-3xl bg-white dark:bg-[#182234] border border-slate-200 dark:border-[#273449] p-5 shadow-2xl"
            >
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-base font-semibold text-slate-900 dark:text-slate-50">
                  Forward to contact
                </h3>
                <button
                  type="button"
                  onClick={() => setForwardingMsg(null)}
                  aria-label="Close forward modal"
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-100 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              {connectedForwardTargets.length === 0 ? (
                <p className="py-8 text-center text-sm text-slate-500 dark:text-slate-400">
                  No other connected contacts available.
                </p>
              ) : (
                <ul className="space-y-1 max-h-72 overflow-y-auto connecta-scroll">
                  {connectedForwardTargets.map((u) => (
                    <li key={u.id}>
                      <button
                        type="button"
                        onClick={() => {
                          forwardMessage(forwardingMsg, u.id);
                          setForwardingMsg(null);
                        }}
                        className="w-full min-h-[56px] px-3 py-2 rounded-2xl flex items-center justify-between gap-3 hover:bg-slate-100 dark:hover:bg-[#1F2B3F] transition-colors cursor-pointer"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <Avatar
                            name={u.fullName}
                            src={u.avatarUrl}
                            tone={u.avatarTone}
                            size="sm"
                          />
                          <div className="min-w-0 text-left">
                            <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                              {u.fullName}
                            </p>
                            <p className="text-xs font-mono text-slate-500 dark:text-slate-400 truncate">
                              @{u.connectaId}
                            </p>
                          </div>
                        </div>
                        <SendHorizontal className="w-4 h-4 text-[#16A6A1] shrink-0" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Contact Info Modal / Sheet */}
      <AnimatePresence>
        {showContactInfo && (
          <div className="fixed inset-0 z-50 flex items-center justify-end">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowContactInfo(false)}
              className="absolute inset-0 bg-slate-950/45 backdrop-blur-xs"
            />
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="relative h-full w-full max-w-sm bg-white dark:bg-[#182234] border-l border-slate-200 dark:border-[#273449] flex flex-col shadow-2xl"
            >
              <header className="h-16 px-5 flex items-center justify-between border-b border-slate-100 dark:border-[#273449]">
                <h3 className="text-base font-semibold text-slate-900 dark:text-slate-50">
                  Contact Info
                </h3>
                <button
                  type="button"
                  onClick={() => setShowContactInfo(false)}
                  aria-label="Close contact info"
                  className="min-h-[44px] min-w-[44px] -mr-2 inline-flex items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-[#1F2B3F] cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </header>
              <div className="flex-1 overflow-y-auto connecta-scroll p-6 space-y-6">
                <div className="flex flex-col items-center text-center">
                  <Avatar
                    name={contact.fullName}
                    src={contact.avatarUrl}
                    tone={contact.avatarTone}
                    size="2xl"
                    isOnline={!isBlocked && contact.isOnline}
                  />
                  <h4 className="mt-4 text-xl font-bold text-slate-900 dark:text-slate-50">
                    {contact.fullName}
                  </h4>
                  <p className="mt-0.5 text-sm font-mono text-[#0E7471] dark:text-[#5EEAD4]">
                    @{contact.connectaId}
                  </p>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    {statusLine}
                  </p>

                  <div className="mt-5 grid grid-cols-2 gap-3 w-full">
                    <button
                      type="button"
                      disabled={isBlocked}
                      onClick={() => {
                        setShowContactInfo(false);
                        startCall(contact.id, 'audio');
                      }}
                      className="min-h-[46px] rounded-2xl bg-slate-100 dark:bg-[#1F2B3F] hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-40 text-sm font-medium text-slate-800 dark:text-slate-100 inline-flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Phone className="w-4 h-4 text-[#16A6A1]" />
                      <span>Audio</span>
                    </button>
                    <button
                      type="button"
                      disabled={isBlocked}
                      onClick={() => {
                        setShowContactInfo(false);
                        startCall(contact.id, 'video');
                      }}
                      className="min-h-[46px] rounded-2xl bg-slate-100 dark:bg-[#1F2B3F] hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-40 text-sm font-medium text-slate-800 dark:text-slate-100 inline-flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Video className="w-4 h-4 text-[#16A6A1]" />
                      <span>Video</span>
                    </button>
                  </div>
                </div>

                <div className="pt-5 border-t border-slate-100 dark:border-[#273449]">
                  <p className="text-xs font-medium text-slate-400 dark:text-slate-500 mb-1">
                    About
                  </p>
                  <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                    {contact.about}
                  </p>
                </div>

                <div className="pt-5 border-t border-slate-100 dark:border-[#273449] flex items-center justify-between text-sm">
                  <span className="text-slate-600 dark:text-slate-300">
                    Shared media & docs
                  </span>
                  <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100">
                    {sharedMediaCount}
                  </span>
                </div>

                <div className="pt-5 border-t border-slate-100 dark:border-[#273449]">
                  <button
                    type="button"
                    onClick={() => {
                      setShowContactInfo(false);
                      handleBlockToggle();
                    }}
                    className={`w-full min-h-[48px] px-4 rounded-2xl text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                      isBlocked
                        ? 'bg-[#E6F6F5] dark:bg-[#16A6A1]/15 text-[#0E7471] dark:text-[#5EEAD4]'
                        : 'bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 hover:bg-rose-100 dark:hover:bg-rose-950/60'
                    }`}
                  >
                    {isBlocked ? (
                      <ShieldCheck className="w-4 h-4" />
                    ) : (
                      <Ban className="w-4 h-4" />
                    )}
                    <span>
                      {isBlocked
                        ? `Unblock ${contact.fullName}`
                        : `Block ${contact.fullName}`}
                    </span>
                  </button>
                </div>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Image Lightbox */}
      <AnimatePresence>
        {lightboxUrl && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxUrl(null)}
            className="fixed inset-0 z-[70] bg-slate-950/90 backdrop-blur-xs flex items-center justify-center p-4"
          >
            <button
              type="button"
              onClick={() => setLightboxUrl(null)}
              aria-label="Close image preview"
              className="absolute top-4 right-4 min-h-[44px] min-w-[44px] rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer"
            >
              <X className="w-6 h-6" />
            </button>
            <img
              src={lightboxUrl}
              alt="Expanded attachment"
              referrerPolicy="no-referrer"
              onClick={(e) => e.stopPropagation()}
              className="max-w-full max-h-[85dvh] rounded-2xl object-contain shadow-2xl"
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
