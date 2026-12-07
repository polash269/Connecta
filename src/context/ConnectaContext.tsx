import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { createSeedState, DEFAULT_CURRENT_USER, SAMPLE_AUTO_REPLIES } from '../data/mockSeed';
import {
  clearPersistedState,
  loadPersistedState,
  mockCallRepository,
  mockChatRepository,
  mockContactRepository,
  mockStatusRepository,
  savePersistedState,
} from '../services/repositories';
import type {
  ActiveCallSession,
  AppScreen,
  AppSettings,
  CallKind,
  ConfirmDialogState,
  Conversation,
  DetailPaneView,
  HomeTab,
  Message,
  PersistedConnectaState,
  RelationStatus,
  StatusBgTone,
  StatusType,
  StatusUpdate,
  ThemeMode,
  ToastMessage,
  UserProfile,
} from '../types/connecta';

interface PendingRegistration {
  email: string;
  password: string;
}

interface ConnectaContextValue {
  // Navigation
  screen: AppScreen;
  setScreen: (screen: AppScreen) => void;
  activeTab: HomeTab;
  setActiveTab: (tab: HomeTab) => void;
  detailView: DetailPaneView;
  setDetailView: (view: DetailPaneView) => void;
  pendingRegistration: PendingRegistration | null;
  setPendingRegistration: (data: PendingRegistration | null) => void;

  // Theme
  resolvedTheme: 'light' | 'dark';
  themeMode: ThemeMode;
  setThemeMode: (mode: ThemeMode) => void;

  // Domain state
  currentUser: UserProfile;
  directory: UserProfile[];
  relations: Record<string, RelationStatus>;
  conversations: Conversation[];
  activeStatuses: StatusUpdate[];
  calls: PersistedConnectaState['calls'];
  settings: AppSettings;

  // Derived helpers
  getUserById: (id: string) => UserProfile | undefined;
  getRelation: (id: string) => RelationStatus;
  getConversationByContact: (contactId: string) => Conversation | undefined;
  totalUnreadCount: number;
  unviewedStatusCount: number;
  incomingRequestCount: number;
  isConnectaIdAvailable: (id: string) => boolean;

  // Auth & Profile actions
  enterDemoSession: () => void;
  completeSignIn: (email: string) => void;
  completeEmailVerification: () => void;
  completeProfileSetup: (profile: {
    fullName: string;
    connectaId: string;
    about: string;
    avatarUrl?: string;
    avatarTone?: UserProfile['avatarTone'];
  }) => void;
  updateProfile: (patch: Partial<UserProfile>) => void;
  logout: () => void;
  resetDemoData: () => void;

  // Chat actions
  openChat: (contactId: string) => void;
  markConversationRead: (contactId: string) => void;
  sendMessage: (
    contactId: string,
    payload: Omit<Message, 'id' | 'senderId' | 'timestamp' | 'status'>
  ) => void;
  editMessage: (contactId: string, messageId: string, newText: string) => void;
  deleteMessage: (contactId: string, messageId: string, mode: 'me' | 'everyone') => void;
  forwardMessage: (message: Message, targetContactId: string) => void;

  // Status (24h Updates) actions
  statusViewerUserId: string | null;
  openStatusViewer: (userId: string) => void;
  closeStatusViewer: () => void;
  createStatus: (input: {
    type: StatusType;
    content: string;
    mediaUrl?: string;
    bgTone?: StatusBgTone;
    fontStyle?: 'sans' | 'display' | 'mono';
    durationSec?: number;
  }) => void;
  markStatusViewed: (statusId: string) => void;
  deleteStatus: (statusId: string) => void;

  // Call actions
  activeCall: ActiveCallSession | null;
  startCall: (contactId: string, kind: CallKind) => void;
  toggleCallMute: () => void;
  toggleCallSpeaker: () => void;
  toggleCallCamera: () => void;
  switchCallCamera: () => void;
  endCall: () => void;

  // Contact Discovery & Blocking actions
  sendConnectionRequest: (userId: string) => void;
  cancelConnectionRequest: (userId: string) => void;
  acceptConnectionRequest: (userId: string) => void;
  rejectConnectionRequest: (userId: string) => void;
  blockUser: (userId: string) => void;
  unblockUser: (userId: string) => void;

  // Settings actions
  updatePrivacy: (patch: Partial<AppSettings['privacy']>) => void;
  updateNotifications: (patch: Partial<AppSettings['notifications']>) => void;

  // UI feedback
  toasts: ToastMessage[];
  showToast: (text: string, variant?: ToastMessage['variant']) => void;
  dismissToast: (id: string) => void;
  confirmDialog: ConfirmDialogState | null;
  openConfirm: (dialog: ConfirmDialogState) => void;
  closeConfirm: () => void;
}

const ConnectaContext = createContext<ConnectaContextValue | null>(null);

export function ConnectaProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<PersistedConnectaState>(() => loadPersistedState());
  // Always start at Splash on initial load per confirmed preference
  const [screen, setScreen] = useState<AppScreen>('splash');
  const [activeTab, setActiveTab] = useState<HomeTab>('chats');
  const [detailView, setDetailView] = useState<DetailPaneView>({ kind: 'empty' });
  const [pendingRegistration, setPendingRegistration] = useState<PendingRegistration | null>(null);
  const [statusViewerUserId, setStatusViewerUserId] = useState<string | null>(null);
  const [activeCall, setActiveCall] = useState<ActiveCallSession | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [confirmDialog, setConfirmDialog] = useState<ConfirmDialogState | null>(null);
  const [systemDark, setSystemDark] = useState<boolean>(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-color-scheme: dark)').matches
      : false
  );
  const [nowTick, setNowTick] = useState<number>(() => Date.now());

  const timersRef = useRef<number[]>([]);
  const callTimersRef = useRef<number[]>([]);
  const replyCounterRef = useRef<Record<string, number>>({});

  const scheduleTimer = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      timersRef.current = timersRef.current.filter((t) => t !== id);
      fn();
    }, ms);
    timersRef.current.push(id);
    return id;
  }, []);

  // Cleanup all scheduled timers on unmount
  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
      callTimersRef.current.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  // Persist domain state
  useEffect(() => {
    savePersistedState(state);
  }, [state]);

  // Periodically check 24-hour status expiration
  useEffect(() => {
    const interval = window.setInterval(() => {
      setNowTick(Date.now());
    }, 60 * 1000);
    return () => window.clearInterval(interval);
  }, []);

  // Listen to OS dark mode changes for System theme setting
  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const listener = (event: MediaQueryListEvent) => setSystemDark(event.matches);
    media.addEventListener('change', listener);
    return () => media.removeEventListener('change', listener);
  }, []);

  const resolvedTheme: 'light' | 'dark' =
    state.settings.themeMode === 'system'
      ? systemDark
        ? 'dark'
        : 'light'
      : state.settings.themeMode;

  useEffect(() => {
    const root = document.documentElement;
    if (resolvedTheme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) {
      themeMeta.setAttribute('content', resolvedTheme === 'dark' ? '#111827' : '#16A6A1');
    }
  }, [resolvedTheme]);

  // Toast helpers
  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (text: string, variant: ToastMessage['variant'] = 'info') => {
      const id = `toast_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-2), { id, text, variant }]);
      scheduleTimer(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3000);
    },
    [scheduleTimer]
  );

  const openConfirm = useCallback((dialog: ConfirmDialogState) => {
    setConfirmDialog(dialog);
  }, []);

  const closeConfirm = useCallback(() => {
    setConfirmDialog(null);
  }, []);

  // Derived lookups
  const activeStatuses = useMemo(
    () => mockStatusRepository.pruneExpired(state.statuses, nowTick),
    [state.statuses, nowTick]
  );

  const getUserById = useCallback(
    (id: string) => {
      if (id === 'me') return state.currentUser;
      return state.directory.find((u) => u.id === id);
    },
    [state.currentUser, state.directory]
  );

  const getRelation = useCallback(
    (id: string): RelationStatus => state.relations[id] ?? 'none',
    [state.relations]
  );

  const getConversationByContact = useCallback(
    (contactId: string) => state.conversations.find((c) => c.participantId === contactId),
    [state.conversations]
  );

  const totalUnreadCount = useMemo(
    () =>
      state.conversations.reduce((acc, conv) => {
        if (state.relations[conv.participantId] === 'blocked') return acc;
        return acc + conv.unreadCount;
      }, 0),
    [state.conversations, state.relations]
  );

  const unviewedStatusCount = useMemo(() => {
    const unviewedUsers = new Set<string>();
    for (const s of activeStatuses) {
      if (
        s.userId !== 'me' &&
        !s.viewedByMe &&
        state.relations[s.userId] === 'connected'
      ) {
        unviewedUsers.add(s.userId);
      }
    }
    return unviewedUsers.size;
  }, [activeStatuses, state.relations]);

  const incomingRequestCount = useMemo(
    () => Object.values(state.relations).filter((r) => r === 'incoming_request').length,
    [state.relations]
  );

  const isConnectaIdAvailable = useCallback(
    (id: string) =>
      mockContactRepository.isConnectaIdAvailable(id, state.directory, state.currentUser.id),
    [state.directory, state.currentUser.id]
  );

  // Theme action
  const setThemeMode = useCallback((mode: ThemeMode) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, themeMode: mode },
    }));
  }, []);

  // Auth & Profile actions
  const enterDemoSession = useCallback(() => {
    setState((prev) => ({ ...prev, authenticated: true }));
    setActiveTab('chats');
    setDetailView((prev) => {
      if (typeof window !== 'undefined' && window.innerWidth >= 768) {
        return { kind: 'chat', contactId: 'u_maya' };
      }
      return prev.kind === 'chat' ? prev : { kind: 'empty' };
    });
    setScreen('home');
    showToast('Signed in to demo workspace', 'success');
  }, [showToast]);

  const completeSignIn = useCallback(
    (email: string) => {
      const cleanEmail = email.trim().toLowerCase();
      setState((prev) => ({
        ...prev,
        authenticated: true,
        currentUser: {
          ...prev.currentUser,
          email: cleanEmail || prev.currentUser.email,
          emailVerified: true,
        },
      }));
      setActiveTab('chats');
      if (typeof window !== 'undefined' && window.innerWidth >= 768) {
        setDetailView({ kind: 'chat', contactId: 'u_maya' });
      } else {
        setDetailView({ kind: 'empty' });
      }
      setScreen('home');
      showToast('Welcome back to CONNECTA', 'success');
    },
    [showToast]
  );

  const completeEmailVerification = useCallback(() => {
    setState((prev) => ({
      ...prev,
      currentUser: {
        ...prev.currentUser,
        email: pendingRegistration?.email || prev.currentUser.email,
        emailVerified: true,
      },
    }));
    setScreen('profile-setup');
    showToast('Email verified successfully', 'success');
  }, [pendingRegistration, showToast]);

  const completeProfileSetup = useCallback(
    (profile: {
      fullName: string;
      connectaId: string;
      about: string;
      avatarUrl?: string;
      avatarTone?: UserProfile['avatarTone'];
    }) => {
      setState((prev) => ({
        ...prev,
        authenticated: true,
        currentUser: {
          ...prev.currentUser,
          fullName: profile.fullName.trim(),
          connectaId: profile.connectaId.trim().toLowerCase().replace(/^@/, ''),
          about: profile.about.trim() || 'Hey there! I am using CONNECTA.',
          avatarUrl: profile.avatarUrl,
          avatarTone: profile.avatarTone || prev.currentUser.avatarTone,
          email: pendingRegistration?.email || prev.currentUser.email,
          emailVerified: true,
        },
      }));
      setPendingRegistration(null);
      setActiveTab('chats');
      if (typeof window !== 'undefined' && window.innerWidth >= 768) {
        setDetailView({ kind: 'chat', contactId: 'u_maya' });
      } else {
        setDetailView({ kind: 'empty' });
      }
      setScreen('home');
      showToast('Profile saved — welcome to CONNECTA!', 'success');
    },
    [pendingRegistration, showToast]
  );

  const updateProfile = useCallback(
    (patch: Partial<UserProfile>) => {
      setState((prev) => ({
        ...prev,
        currentUser: {
          ...prev.currentUser,
          ...patch,
          connectaId: patch.connectaId
            ? patch.connectaId.trim().toLowerCase().replace(/^@/, '')
            : prev.currentUser.connectaId,
        },
      }));
      showToast('Profile updated', 'success');
    },
    [showToast]
  );

  const logout = useCallback(() => {
    setActiveCall(null);
    setStatusViewerUserId(null);
    setDetailView({ kind: 'empty' });
    setState((prev) => ({ ...prev, authenticated: false }));
    setScreen('welcome');
    showToast('You have logged out', 'info');
  }, [showToast]);

  const resetDemoData = useCallback(() => {
    clearPersistedState();
    const fresh = createSeedState();
    fresh.authenticated = true;
    fresh.currentUser = { ...DEFAULT_CURRENT_USER };
    setState(fresh);
    setActiveTab('chats');
    setDetailView(
      typeof window !== 'undefined' && window.innerWidth >= 768
        ? { kind: 'chat', contactId: 'u_maya' }
        : { kind: 'empty' }
    );
    showToast('Prototype data restored to defaults', 'success');
  }, [showToast]);

  // Messaging actions
  const markConversationRead = useCallback((contactId: string) => {
    setState((prev) => {
      const target = prev.conversations.find((c) => c.participantId === contactId);
      if (!target || target.unreadCount === 0) return prev;
      return {
        ...prev,
        conversations: prev.conversations.map((c) =>
          c.participantId === contactId ? { ...c, unreadCount: 0 } : c
        ),
      };
    });
  }, []);

  const openChat = useCallback(
    (contactId: string) => {
      setState((prev) => {
        const exists = prev.conversations.some((c) => c.participantId === contactId);
        if (exists) {
          return {
            ...prev,
            conversations: prev.conversations.map((c) =>
              c.participantId === contactId ? { ...c, unreadCount: 0 } : c
            ),
          };
        }
        const newConv: Conversation = {
          id: mockChatRepository.createConversationId(contactId),
          participantId: contactId,
          unreadCount: 0,
          messages: [],
          updatedAt: Date.now(),
        };
        return {
          ...prev,
          conversations: [newConv, ...prev.conversations],
        };
      });
      setActiveTab('chats');
      setDetailView({ kind: 'chat', contactId });
    },
    []
  );

  const sendMessage = useCallback(
    (
      contactId: string,
      payload: Omit<Message, 'id' | 'senderId' | 'timestamp' | 'status'>
    ) => {
      if (state.relations[contactId] === 'blocked') {
        showToast('Unblock this contact before sending messages.', 'error');
        return;
      }

      const msgId = mockChatRepository.createMessageId();
      const now = Date.now();
      const newMessage: Message = {
        ...payload,
        id: msgId,
        senderId: 'me',
        timestamp: now,
        status: 'sent',
      };

      setState((prev) => {
        const exists = prev.conversations.some((c) => c.participantId === contactId);
        const updatedConvs = exists
          ? prev.conversations.map((c) =>
              c.participantId === contactId
                ? {
                    ...c,
                    messages: [...c.messages, newMessage],
                    updatedAt: now,
                    unreadCount: 0,
                  }
                : c
            )
          : [
              {
                id: mockChatRepository.createConversationId(contactId),
                participantId: contactId,
                unreadCount: 0,
                messages: [newMessage],
                updatedAt: now,
              },
              ...prev.conversations,
            ];
        return { ...prev, conversations: updatedConvs };
      });

      // Simulated delivery progression: Sent -> Delivered -> Seen -> Typing -> Contextual Auto-reply
      scheduleTimer(() => {
        setState((prev) => ({
          ...prev,
          conversations: prev.conversations.map((c) =>
            c.participantId === contactId
              ? {
                  ...c,
                  messages: c.messages.map((m) =>
                    m.id === msgId ? { ...m, status: 'delivered' } : m
                  ),
                }
              : c
          ),
        }));
      }, 650);

      scheduleTimer(() => {
        setState((prev) => {
          if (prev.relations[contactId] === 'blocked') return prev;
          return {
            ...prev,
            conversations: prev.conversations.map((c) =>
              c.participantId === contactId
                ? {
                    ...c,
                    isTyping: true,
                    messages: c.messages.map((m) =>
                      m.id === msgId
                        ? {
                            ...m,
                            status: prev.settings.privacy.readReceipts ? 'seen' : 'delivered',
                          }
                        : m
                    ),
                  }
                : c
            ),
          };
        });
      }, 1450);

      scheduleTimer(() => {
        const pool = SAMPLE_AUTO_REPLIES[contactId] || SAMPLE_AUTO_REPLIES.default;
        const idx = replyCounterRef.current[contactId] ?? 0;
        replyCounterRef.current[contactId] = (idx + 1) % pool.length;

        let replyText = pool[idx];
        if (payload.type === 'voice') {
          replyText = 'Just listened to your voice note — makes total sense!';
        } else if (payload.type === 'image') {
          replyText = 'Great photo! Thanks for sharing that with me.';
        } else if (payload.type === 'video') {
          replyText = 'Nice clip! Watching it again now.';
        } else if (payload.type === 'document') {
          replyText = `Received ${payload.fileName || 'your file'} — I will take a look shortly.`;
        } else if (payload.text && /\?$/.test(payload.text.trim())) {
          replyText = 'Yes, definitely! Let us lock that in for later today.';
        }

        const replyTime = Date.now();
        const replyMsg: Message = {
          id: mockChatRepository.createMessageId(),
          senderId: contactId,
          type: 'text',
          text: replyText,
          timestamp: replyTime,
          status: 'delivered',
        };

        setState((prev) => {
          if (prev.relations[contactId] === 'blocked') return prev;
          return {
            ...prev,
            conversations: prev.conversations.map((c) =>
              c.participantId === contactId
                ? {
                    ...c,
                    isTyping: false,
                    messages: [...c.messages, replyMsg],
                    updatedAt: replyTime,
                  }
                : c
            ),
          };
        });
      }, 3100);
    },
    [scheduleTimer, showToast, state.relations]
  );

  const editMessage = useCallback(
    (contactId: string, messageId: string, newText: string) => {
      const trimmed = newText.trim();
      if (!trimmed) return;
      setState((prev) => ({
        ...prev,
        conversations: prev.conversations.map((c) =>
          c.participantId === contactId
            ? {
                ...c,
                messages: c.messages.map((m) =>
                  m.id === messageId && m.senderId === 'me' && !m.deletedForEveryone
                    ? { ...m, text: trimmed, editedAt: Date.now() }
                    : m
                ),
              }
            : c
        ),
      }));
      showToast('Message edited', 'success');
    },
    [showToast]
  );

  const deleteMessage = useCallback(
    (contactId: string, messageId: string, mode: 'me' | 'everyone') => {
      setState((prev) => ({
        ...prev,
        conversations: prev.conversations.map((c) =>
          c.participantId === contactId
            ? {
                ...c,
                messages: c.messages.map((m) => {
                  if (m.id !== messageId) return m;
                  if (mode === 'everyone') {
                    return {
                      ...m,
                      deletedForEveryone: true,
                      text: undefined,
                      mediaUrl: undefined,
                      mediaCaption: undefined,
                      fileName: undefined,
                      fileSize: undefined,
                      waveform: undefined,
                    };
                  }
                  return { ...m, deletedForMe: true };
                }),
              }
            : c
        ),
      }));
      showToast(
        mode === 'everyone' ? 'Deleted for everyone' : 'Deleted for you',
        'info'
      );
    },
    [showToast]
  );

  const forwardMessage = useCallback(
    (message: Message, targetContactId: string) => {
      const targetUser = getUserById(targetContactId);
      sendMessage(targetContactId, {
        type: message.type,
        text: message.text,
        mediaUrl: message.mediaUrl,
        mediaCaption: message.mediaCaption,
        fileName: message.fileName,
        fileSize: message.fileSize,
        durationSec: message.durationSec,
        waveform: message.waveform,
        forwarded: true,
      });
      showToast(
        `Forwarded to ${targetUser?.fullName || 'contact'}`,
        'success'
      );
    },
    [getUserById, sendMessage, showToast]
  );

  // Status actions
  const openStatusViewer = useCallback((userId: string) => {
    setStatusViewerUserId(userId);
  }, []);

  const closeStatusViewer = useCallback(() => {
    setStatusViewerUserId(null);
  }, []);

  const createStatus = useCallback(
    (input: {
      type: StatusType;
      content: string;
      mediaUrl?: string;
      bgTone?: StatusBgTone;
      fontStyle?: 'sans' | 'display' | 'mono';
      durationSec?: number;
    }) => {
      const now = Date.now();
      const newStatus: StatusUpdate = {
        id: `st_${now}_${Math.random().toString(36).slice(2, 6)}`,
        userId: 'me',
        type: input.type,
        content: input.content.trim(),
        mediaUrl: input.mediaUrl,
        bgTone: input.bgTone || 'teal',
        fontStyle: input.fontStyle || 'display',
        durationSec: input.durationSec,
        createdAt: now,
        expiresAt: mockStatusRepository.buildExpiryTimestamp(now),
        viewedByMe: true,
        viewCount: 0,
      };
      setState((prev) => ({
        ...prev,
        statuses: [newStatus, ...mockStatusRepository.pruneExpired(prev.statuses, now)],
      }));
      setNowTick(now);
      setDetailView({ kind: 'empty' });
      showToast('Status posted · Expires in 24h', 'success');
    },
    [showToast]
  );

  const markStatusViewed = useCallback((statusId: string) => {
    setState((prev) => {
      const found = prev.statuses.find((s) => s.id === statusId);
      if (!found || found.viewedByMe) return prev;
      return {
        ...prev,
        statuses: prev.statuses.map((s) =>
          s.id === statusId ? { ...s, viewedByMe: true } : s
        ),
      };
    });
  }, []);

  const deleteStatus = useCallback(
    (statusId: string) => {
      setState((prev) => ({
        ...prev,
        statuses: prev.statuses.filter((s) => s.id !== statusId),
      }));
      showToast('Status update deleted', 'info');
    },
    [showToast]
  );

  // Call actions
  const clearCallTimers = useCallback(() => {
    callTimersRef.current.forEach((id) => window.clearTimeout(id));
    callTimersRef.current = [];
  }, []);

  const startCall = useCallback(
    (contactId: string, kind: CallKind) => {
      if (state.relations[contactId] === 'blocked') {
        showToast('Unblock this contact to place a call.', 'error');
        return;
      }
      clearCallTimers();
      const startedAt = Date.now();
      setActiveCall({
        contactId,
        kind,
        stage: 'calling',
        startedAt,
        isMuted: false,
        isSpeakerOn: kind === 'video',
        isCameraOn: kind === 'video',
        cameraFacing: 'front',
      });

      const t1 = window.setTimeout(() => {
        setActiveCall((prev) =>
          prev && prev.startedAt === startedAt ? { ...prev, stage: 'ringing' } : prev
        );
      }, 1100);

      const t2 = window.setTimeout(() => {
        setActiveCall((prev) =>
          prev && prev.startedAt === startedAt
            ? { ...prev, stage: 'connected', connectedAt: Date.now() }
            : prev
        );
      }, 2800);

      callTimersRef.current = [t1, t2];
    },
    [clearCallTimers, showToast, state.relations]
  );

  const toggleCallMute = useCallback(() => {
    setActiveCall((prev) => (prev ? { ...prev, isMuted: !prev.isMuted } : null));
  }, []);

  const toggleCallSpeaker = useCallback(() => {
    setActiveCall((prev) => (prev ? { ...prev, isSpeakerOn: !prev.isSpeakerOn } : null));
  }, []);

  const toggleCallCamera = useCallback(() => {
    setActiveCall((prev) => (prev ? { ...prev, isCameraOn: !prev.isCameraOn } : null));
  }, []);

  const switchCallCamera = useCallback(() => {
    setActiveCall((prev) =>
      prev
        ? { ...prev, cameraFacing: prev.cameraFacing === 'front' ? 'rear' : 'front' }
        : null
    );
  }, []);

  const endCall = useCallback(() => {
    clearCallTimers();
    setActiveCall((prev) => {
      if (!prev) return null;
      const durationSec = prev.connectedAt
        ? Math.max(1, Math.floor((Date.now() - prev.connectedAt) / 1000))
        : 0;
      const record = mockCallRepository.createRecord(
        prev.contactId,
        prev.kind,
        durationSec,
        prev.startedAt
      );
      setState((s) => ({
        ...s,
        calls: [record, ...s.calls],
      }));
      return null;
    });
    showToast('Call ended', 'info');
  }, [clearCallTimers, showToast]);

  // Contact Discovery & Blocking
  const sendConnectionRequest = useCallback(
    (userId: string) => {
      const user = getUserById(userId);
      setState((prev) => ({
        ...prev,
        relations: { ...prev.relations, [userId]: 'outgoing_request' },
      }));
      showToast(`Connection request sent to ${user?.fullName || 'user'}`, 'success');
    },
    [getUserById, showToast]
  );

  const cancelConnectionRequest = useCallback(
    (userId: string) => {
      setState((prev) => ({
        ...prev,
        relations: { ...prev.relations, [userId]: 'none' },
      }));
      showToast('Connection request cancelled', 'info');
    },
    [showToast]
  );

  const acceptConnectionRequest = useCallback(
    (userId: string) => {
      const user = getUserById(userId);
      const now = Date.now();
      setState((prev) => {
        const exists = prev.conversations.some((c) => c.participantId === userId);
        const newConversations: Conversation[] = exists
          ? prev.conversations
          : [
              {
                id: mockChatRepository.createConversationId(userId),
                participantId: userId,
                unreadCount: 1,
                updatedAt: now,
                messages: [
                  {
                    id: mockChatRepository.createMessageId(),
                    senderId: userId,
                    type: 'text' as const,
                    text: `Hey ${prev.currentUser.fullName.split(' ')[0]}! Thanks for connecting on CONNECTA.`,
                    timestamp: now,
                    status: 'delivered' as const,
                  },
                ],
              },
              ...prev.conversations,
            ];
        return {
          ...prev,
          relations: { ...prev.relations, [userId]: 'connected' },
          conversations: newConversations,
        };
      });
      showToast(`You are now connected with ${user?.fullName || 'user'}`, 'success');
    },
    [getUserById, showToast]
  );

  const rejectConnectionRequest = useCallback(
    (userId: string) => {
      setState((prev) => ({
        ...prev,
        relations: { ...prev.relations, [userId]: 'none' },
      }));
      showToast('Connection request declined', 'info');
    },
    [showToast]
  );

  const blockUser = useCallback(
    (userId: string) => {
      const user = getUserById(userId);
      setState((prev) => ({
        ...prev,
        relations: { ...prev.relations, [userId]: 'blocked' },
        conversations: prev.conversations.map((c) =>
          c.participantId === userId ? { ...c, isTyping: false, unreadCount: 0 } : c
        ),
      }));
      showToast(`${user?.fullName || 'User'} has been blocked`, 'info');
    },
    [getUserById, showToast]
  );

  const unblockUser = useCallback(
    (userId: string) => {
      const user = getUserById(userId);
      setState((prev) => ({
        ...prev,
        relations: { ...prev.relations, [userId]: 'connected' },
      }));
      showToast(`${user?.fullName || 'User'} has been unblocked`, 'success');
    },
    [getUserById, showToast]
  );

  // Settings actions
  const updatePrivacy = useCallback(
    (patch: Partial<AppSettings['privacy']>) => {
      setState((prev) => ({
        ...prev,
        settings: {
          ...prev.settings,
          privacy: { ...prev.settings.privacy, ...patch },
        },
      }));
      showToast('Privacy setting saved', 'success');
    },
    [showToast]
  );

  const updateNotifications = useCallback(
    (patch: Partial<AppSettings['notifications']>) => {
      setState((prev) => ({
        ...prev,
        settings: {
          ...prev.settings,
          notifications: { ...prev.settings.notifications, ...patch },
        },
      }));
    },
    []
  );

  const value: ConnectaContextValue = {
    screen,
    setScreen,
    activeTab,
    setActiveTab,
    detailView,
    setDetailView,
    pendingRegistration,
    setPendingRegistration,
    resolvedTheme,
    themeMode: state.settings.themeMode,
    setThemeMode,
    currentUser: state.currentUser,
    directory: state.directory,
    relations: state.relations,
    conversations: state.conversations,
    activeStatuses,
    calls: state.calls,
    settings: state.settings,
    getUserById,
    getRelation,
    getConversationByContact,
    totalUnreadCount,
    unviewedStatusCount,
    incomingRequestCount,
    isConnectaIdAvailable,
    enterDemoSession,
    completeSignIn,
    completeEmailVerification,
    completeProfileSetup,
    updateProfile,
    logout,
    resetDemoData,
    openChat,
    markConversationRead,
    sendMessage,
    editMessage,
    deleteMessage,
    forwardMessage,
    statusViewerUserId,
    openStatusViewer,
    closeStatusViewer,
    createStatus,
    markStatusViewed,
    deleteStatus,
    activeCall,
    startCall,
    toggleCallMute,
    toggleCallSpeaker,
    toggleCallCamera,
    switchCallCamera,
    endCall,
    sendConnectionRequest,
    cancelConnectionRequest,
    acceptConnectionRequest,
    rejectConnectionRequest,
    blockUser,
    unblockUser,
    updatePrivacy,
    updateNotifications,
    toasts,
    showToast,
    dismissToast,
    confirmDialog,
    openConfirm,
    closeConfirm,
  };

  return <ConnectaContext.Provider value={value}>{children}</ConnectaContext.Provider>;
}

export function useConnecta(): ConnectaContextValue {
  const ctx = useContext(ConnectaContext);
  if (!ctx) throw new Error('useConnecta must be used inside ConnectaProvider');
  return ctx;
}
