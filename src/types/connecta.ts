/**
 * CONNECTA Domain Models
 * Structured for clean 1:1 mapping to Dart/Flutter models and future
 * Firebase Authentication, Cloud Firestore, Firebase Storage, FCM, and WebRTC backends.
 */

export type ThemeMode = 'light' | 'dark' | 'system';

export type PrivacyVisibility = 'everyone' | 'contacts' | 'nobody';

export type AvatarTone =
  | 'teal'
  | 'slate'
  | 'indigo'
  | 'emerald'
  | 'amber'
  | 'rose'
  | 'sky';

export type RelationStatus =
  | 'connected'
  | 'incoming_request'
  | 'outgoing_request'
  | 'blocked'
  | 'none';

export interface UserProfile {
  id: string;
  connectaId: string; // Unique lowercase handle without '@', e.g. "maya.lin"
  fullName: string;
  email: string;
  avatarUrl?: string;
  avatarTone: AvatarTone;
  about: string;
  isOnline: boolean;
  lastSeenText: string;
  emailVerified: boolean;
}

export type MessageType = 'text' | 'image' | 'video' | 'document' | 'voice';

export type MessageDeliveryStatus = 'sent' | 'delivered' | 'seen';

export interface Message {
  id: string;
  senderId: string; // 'me' or contact UserProfile.id
  type: MessageType;
  text?: string;
  mediaUrl?: string;
  mediaCaption?: string;
  fileName?: string;
  fileSize?: string;
  durationSec?: number;
  waveform?: number[];
  timestamp: number; // Unix ms
  status: MessageDeliveryStatus;
  replyToId?: string;
  editedAt?: number;
  forwarded?: boolean;
  deletedForEveryone?: boolean;
  deletedForMe?: boolean;
}

export interface Conversation {
  id: string;
  participantId: string; // Strictly 1:1 personal messaging
  unreadCount: number;
  isTyping?: boolean;
  messages: Message[];
  updatedAt: number;
}

export type StatusType = 'text' | 'photo' | 'video';

export type StatusBgTone =
  | 'teal'
  | 'midnight'
  | 'forest'
  | 'dusk'
  | 'plum'
  | 'charcoal';

export interface StatusUpdate {
  id: string;
  userId: string; // 'me' or contact id
  type: StatusType;
  content: string; // text body for text status, caption for photo/video
  mediaUrl?: string;
  bgTone?: StatusBgTone;
  fontStyle?: 'sans' | 'display' | 'mono';
  durationSec?: number;
  createdAt: number;
  expiresAt: number; // Strictly createdAt + 24 hours
  viewedByMe: boolean;
  viewCount?: number;
}

export type CallKind = 'audio' | 'video';

export type CallDirection = 'incoming' | 'outgoing' | 'missed';

export interface CallRecord {
  id: string;
  contactId: string;
  kind: CallKind;
  direction: CallDirection;
  timestamp: number;
  durationSec: number; // 0 for missed/unanswered
}

export type ActiveCallStage = 'calling' | 'ringing' | 'connected' | 'ended';

export interface ActiveCallSession {
  contactId: string;
  kind: CallKind;
  stage: ActiveCallStage;
  startedAt: number;
  connectedAt?: number;
  isMuted: boolean;
  isSpeakerOn: boolean;
  isCameraOn: boolean;
  cameraFacing: 'front' | 'rear';
}

export interface AppSettings {
  themeMode: ThemeMode;
  privacy: {
    lastSeen: PrivacyVisibility;
    profilePhoto: PrivacyVisibility;
    about: PrivacyVisibility;
    readReceipts: boolean;
  };
  notifications: {
    messageSound: boolean;
    callVibration: boolean;
    showPreview: boolean;
    statusUpdates: boolean;
  };
}

export type AppScreen =
  | 'splash'
  | 'welcome'
  | 'login'
  | 'register'
  | 'forgot-password'
  | 'verify-email'
  | 'profile-setup'
  | 'home';

export type HomeTab = 'chats' | 'updates' | 'calls' | 'settings';

export type SettingsSection =
  | 'profile'
  | 'account'
  | 'privacy'
  | 'notifications'
  | 'appearance'
  | 'about';

export type DetailPaneView =
  | { kind: 'empty' }
  | { kind: 'chat'; contactId: string }
  | { kind: 'discovery' }
  | { kind: 'status-composer'; initialType?: StatusType }
  | { kind: 'new-call' }
  | { kind: 'settings'; section: SettingsSection };

export interface ToastMessage {
  id: string;
  text: string;
  variant: 'info' | 'success' | 'error';
}

export interface ConfirmDialogState {
  title: string;
  message: string;
  confirmLabel: string;
  cancelLabel?: string;
  destructive?: boolean;
  onConfirm: () => void;
}

export interface PersistedConnectaState {
  version: number;
  authenticated: boolean;
  currentUser: UserProfile;
  directory: UserProfile[];
  relations: Record<string, RelationStatus>;
  conversations: Conversation[];
  statuses: StatusUpdate[];
  calls: CallRecord[];
  settings: AppSettings;
}
