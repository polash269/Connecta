/**
 * CONNECTA Repository Adapter Contracts & Local Prototype Persistence
 *
 * NOTE: This prototype stores all state locally in browser localStorage.
 * Authentication, messaging, media attachments, statuses, and calls are
 * simulated and are NOT connected to a live backend.
 *
 * Replace these implementations when migrating to production:
 * - IAuthRepository    -> Firebase Authentication
 * - IChatRepository    -> Cloud Firestore + Firebase Storage + FCM
 * - IStatusRepository  -> Cloud Firestore (24h TTL) + Firebase Storage
 * - ICallRepository    -> WebRTC signaling via Cloud Firestore
 * - IContactRepository -> Cloud Firestore indexed `connectaId` lookup
 */

import { createSeedState, STATE_VERSION, TWENTY_FOUR_HOURS_MS } from '../data/mockSeed';
import type {
  CallKind,
  CallRecord,
  Message,
  PersistedConnectaState,
  StatusUpdate,
  UserProfile,
} from '../types/connecta';

const STORAGE_KEY = 'connecta_prototype_state_v1';

export interface IAuthRepository {
  signIn(email: string, password: string): Promise<{ ok: boolean; error?: string }>;
  register(email: string, password: string): Promise<{ ok: boolean; error?: string }>;
  verifyEmailCode(code: string): Promise<{ ok: boolean; error?: string }>;
  sendPasswordReset(email: string): Promise<{ ok: boolean; error?: string }>;
}

export interface IContactRepository {
  isConnectaIdAvailable(
    connectaId: string,
    directory: UserProfile[],
    currentUserId?: string
  ): boolean;
  searchByConnectaId(
    query: string,
    directory: UserProfile[],
    currentUserConnectaId: string
  ): Promise<UserProfile[]>;
}

export interface IStatusRepository {
  pruneExpired(statuses: StatusUpdate[], now?: number): StatusUpdate[];
  buildExpiryTimestamp(createdAt: number): number;
}

export interface IChatRepository {
  createMessageId(): string;
  createConversationId(participantId: string): string;
  sortMessages(messages: Message[]): Message[];
}

export interface ICallRepository {
  createRecord(
    contactId: string,
    kind: CallKind,
    durationSec: number,
    timestamp?: number
  ): CallRecord;
}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export const mockAuthRepository: IAuthRepository = {
  async signIn(email, password) {
    await wait(520);
    const trimmed = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      return { ok: false, error: 'Please enter a valid email address.' };
    }
    if (password.length < 6) {
      return { ok: false, error: 'Password must be at least 6 characters.' };
    }
    if (trimmed === 'error@example.com') {
      return { ok: false, error: 'Incorrect email or password. Try again.' };
    }
    return { ok: true };
  },

  async register(email, password) {
    await wait(600);
    const trimmed = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      return { ok: false, error: 'Please enter a valid email address.' };
    }
    if (trimmed === 'taken@example.com') {
      return { ok: false, error: 'An account with this email already exists.' };
    }
    if (password.length < 8) {
      return { ok: false, error: 'Use at least 8 characters for your password.' };
    }
    return { ok: true };
  },

  async verifyEmailCode(code) {
    await wait(500);
    if (!/^\d{6}$/.test(code)) {
      return { ok: false, error: 'Enter the 6-digit verification code sent to your email.' };
    }
    if (code === '000000') {
      return { ok: false, error: 'That verification code is invalid or expired.' };
    }
    return { ok: true };
  },

  async sendPasswordReset(email) {
    await wait(550);
    const trimmed = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      return { ok: false, error: 'Enter a valid email address to continue.' };
    }
    return { ok: true };
  },
};

export const mockContactRepository: IContactRepository = {
  isConnectaIdAvailable(connectaId, directory, currentUserId) {
    const normalized = connectaId.trim().toLowerCase().replace(/^@/, '');
    if (!/^[a-z0-9][a-z0-9._]{2,23}$/.test(normalized)) return false;
    return !directory.some(
      (u) => u.id !== currentUserId && u.connectaId.toLowerCase() === normalized
    );
  },

  async searchByConnectaId(query, directory, currentUserConnectaId) {
    await wait(360);
    const clean = query.trim().toLowerCase().replace(/^@/, '');
    if (!clean) return [];
    return directory.filter(
      (u) =>
        u.connectaId.toLowerCase() !== currentUserConnectaId.toLowerCase() &&
        u.connectaId.toLowerCase().includes(clean)
    );
  },
};

export const mockStatusRepository: IStatusRepository = {
  pruneExpired(statuses, now = Date.now()) {
    return statuses.filter((s) => s.expiresAt > now);
  },
  buildExpiryTimestamp(createdAt) {
    return createdAt + TWENTY_FOUR_HOURS_MS;
  },
};

export const mockChatRepository: IChatRepository = {
  createMessageId() {
    return `msg_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  },
  createConversationId(participantId) {
    return `conv_${participantId}`;
  },
  sortMessages(messages) {
    return [...messages].sort((a, b) => a.timestamp - b.timestamp);
  },
};

export const mockCallRepository: ICallRepository = {
  createRecord(contactId, kind, durationSec, timestamp = Date.now()) {
    return {
      id: `call_${timestamp}_${Math.random().toString(36).slice(2, 6)}`,
      contactId,
      kind,
      direction: durationSec > 0 ? 'outgoing' : 'missed',
      timestamp,
      durationSec,
    };
  },
};

export function loadPersistedState(): PersistedConnectaState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createSeedState();
    const parsed = JSON.parse(raw) as PersistedConnectaState;
    if (!parsed || parsed.version !== STATE_VERSION || !parsed.currentUser) {
      return createSeedState();
    }
    return {
      ...parsed,
      statuses: mockStatusRepository.pruneExpired(parsed.statuses || []),
    };
  } catch {
    return createSeedState();
  }
}

export function savePersistedState(state: PersistedConnectaState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota errors (e.g. very large local uploads)
  }
}

export function clearPersistedState(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage access errors
  }
}
