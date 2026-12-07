export function formatChatListTime(timestamp: number): string {
  const date = new Date(timestamp);
  const now = new Date();
  const diffDays = Math.floor(
    (new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime() -
      new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime()) /
      (24 * 60 * 60 * 1000)
  );

  if (diffDays === 0) {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }
  if (diffDays === 1) {
    return 'Yesterday';
  }
  if (diffDays < 7) {
    return date.toLocaleDateString([], { weekday: 'short' });
  }
  return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
}

export function formatMessageTime(timestamp: number): string {
  return new Date(timestamp).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatDateDivider(timestamp: number): string {
  const date = new Date(timestamp);
  const now = new Date();
  const startToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const startMsg = new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
  const diffDays = Math.round((startToday - startMsg) / (24 * 60 * 60 * 1000));

  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Yesterday';
  return date.toLocaleDateString([], {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });
}

export function formatRelativeTime(timestamp: number): string {
  const diffSec = Math.max(0, Math.floor((Date.now() - timestamp) / 1000));
  if (diffSec < 60) return 'Just now';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  return formatChatListTime(timestamp);
}

export function formatExpiryRemaining(expiresAt: number): string {
  const remainingMs = Math.max(0, expiresAt - Date.now());
  const hrs = Math.floor(remainingMs / (60 * 60 * 1000));
  const mins = Math.floor((remainingMs % (60 * 60 * 1000)) / (60 * 1000));
  if (hrs >= 1) return `Expires in ${hrs}h`;
  if (mins >= 1) return `Expires in ${mins}m`;
  return 'Expiring soon';
}

export function formatDuration(totalSec: number): string {
  const safe = Math.max(0, Math.floor(totalSec));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function formatCallDurationWords(totalSec: number): string {
  if (totalSec <= 0) return 'Unanswered';
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  if (mins === 0) return `${secs}s`;
  return `${mins}m ${secs}s`;
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(0)} KB`;
  return `${(kb / 1024).toFixed(1)} MB`;
}

export function validateConnectaIdFormat(raw: string): {
  normalized: string;
  valid: boolean;
  error?: string;
} {
  const normalized = raw.trim().toLowerCase().replace(/^@/, '');
  if (!normalized) {
    return { normalized, valid: false, error: 'CONNECTA ID is required.' };
  }
  if (normalized.length < 3) {
    return { normalized, valid: false, error: 'Use at least 3 characters.' };
  }
  if (normalized.length > 24) {
    return { normalized, valid: false, error: 'Keep it under 24 characters.' };
  }
  if (!/^[a-z0-9][a-z0-9._]*$/.test(normalized)) {
    return {
      normalized,
      valid: false,
      error: 'Start with a letter or number; use letters, numbers, dots, or underscores.',
    };
  }
  if (/[._]{2}/.test(normalized) || /[._]$/.test(normalized)) {
    return {
      normalized,
      valid: false,
      error: 'Avoid consecutive or trailing dots and underscores.',
    };
  }
  return { normalized, valid: true };
}
