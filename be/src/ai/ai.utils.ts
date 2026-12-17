export const VALID = ['low', 'medium', 'high'] as const;
export type Priority = (typeof VALID)[number];

export function normalizePriority(value: unknown): Priority {
  if (typeof value !== 'string') {
    return 'medium';
  }
  const teks = value.trim().toLowerCase();
  if ((VALID as readonly string[]).includes(teks)) {
    return teks as Priority;
  }
  return 'medium';
}

export interface SuggestedPriority {
  priority: Priority;
  reason: string;
}

export function parseAiPriority(data: any): SuggestedPriority {
  const content = data?.choices?.[0]?.message?.content;
  if (typeof content !== 'string') {
    throw new Error('Respons AI kosong');
  }

  let parsed: any;
  try {
    parsed = JSON.parse(content);
  } catch {
    throw new Error('Respons AI tidak valid');
  }

  const reason =
    typeof parsed?.reason === 'string'
      ? parsed.reason.trim().slice(0, 200)
      : '';

  return {
    priority: normalizePriority(parsed?.priority),
    reason: reason || 'Tidak ada alasan',
  };
}

export const VALID_STATES = [
  'Approved',
  'Rejected',
  'Waiting for approval',
] as const;
export type ModerationState = (typeof VALID_STATES)[number];

export const VALID_CATEGORIES = [
  'friendly',
  'spam',
  'toxic',
  'personal_info',
  'neutral',
] as const;
export type ModerationCategory = (typeof VALID_CATEGORIES)[number];

export const VALID_CONFIDENCE = ['low', 'medium', 'high'] as const;
export type ModerationConfidence = (typeof VALID_CONFIDENCE)[number];

export interface ModerationSuggestion {
  suggestedState: ModerationState;
  category: ModerationCategory;
  confidence: ModerationConfidence;
  reason: string;
}

const FALLBACK_MODERATION: ModerationSuggestion = {
  suggestedState: 'Waiting for approval',
  category: 'neutral',
  confidence: 'low',
  reason: 'Output AI tidak sesuai format, gunakan review manual.',
};

function normalizeState(value: unknown): ModerationState {
  if (typeof value !== 'string') return 'Waiting for approval';
  const normalized = value.trim().toLowerCase();
  const matched = VALID_STATES.find((s) => s.toLowerCase() === normalized);
  return matched ?? 'Waiting for approval';
}

function normalizeCategory(value: unknown): ModerationCategory {
  if (typeof value !== 'string') return 'neutral';
  const normalized = value.trim().toLowerCase();
  if ((VALID_CATEGORIES as readonly string[]).includes(normalized)) {
    return normalized as ModerationCategory;
  }
  return 'neutral';
}

function normalizeConfidence(value: unknown): ModerationConfidence {
  if (typeof value !== 'string') return 'low';
  const normalized = value.trim().toLowerCase();
  if ((VALID_CONFIDENCE as readonly string[]).includes(normalized)) {
    return normalized as ModerationConfidence;
  }
  return 'low';
}

export function normalizeModeration(raw: unknown): ModerationSuggestion {
  if (!raw || typeof raw !== 'object') {
    return { ...FALLBACK_MODERATION };
  }

  const obj = raw as Record<string, unknown>;
  const reason =
    typeof obj.reason === 'string' && obj.reason.trim()
      ? obj.reason.trim().slice(0, 200)
      : 'Tidak ada alasan';

  return {
    suggestedState: normalizeState(obj.suggestedState),
    category: normalizeCategory(obj.category),
    confidence: normalizeConfidence(obj.confidence),
    reason,
  };
}

export function parseAiModeration(data: unknown): ModerationSuggestion {
  const content = (data as { choices?: Array<{ message?: { content?: unknown } }> })
    ?.choices?.[0]?.message?.content;

  if (typeof content !== 'string' || !content.trim()) {
    return {
      ...FALLBACK_MODERATION,
      reason: 'Respons AI kosong, gunakan review manual.',
    };
  }

  const stripped = content
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();

  try {
    const parsed: unknown = JSON.parse(stripped);
    return normalizeModeration(parsed);
  } catch {
    return { ...FALLBACK_MODERATION };
  }
}
