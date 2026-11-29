// When to ask for a review, and where to send people.
//
// Store rules this follows:
// - Ask everyone the same way. No "Do you like Ankitti?" question first, and no sending
//   unhappy people elsewhere (Google Play and Trustpilot both forbid filtering reviewers).
// - No rewards for reviews.
// - Ask rarely: after real use, at a good moment, a few times at most, and never again
//   after "Don't ask again".

export const PLAY_URL = 'https://play.google.com/store/apps/details?id=com.ankitti.app';
export const TRUSTPILOT_URL = 'https://www.trustpilot.com/evaluate/ankitti.com';

const KEY = 'ankitti_review_prompt';
const DAY = 86_400_000;

const MIN_SESSIONS = 5; // finished study sessions before the first ask
const MIN_DAYS = 3; // days since first use before the first ask
const GAP_DAYS = 60; // at least this long between asks
const MAX_ASKS = 3;

interface State {
  firstSeen: number;
  sessions: number;
  asks: number;
  lastAsked: number;
  never: boolean;
}

type AndroidBridge = { requestReview?: () => void };

const read = (): State => {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (s && typeof s.firstSeen === 'number') return s;
  } catch {
    /* fall through to a fresh state */
  }
  return { firstSeen: Date.now(), sessions: 0, asks: 0, lastAsked: 0, never: false };
};

const write = (s: State) => {
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
  } catch {
    /* private mode: we simply ask less */
  }
};

/** The Android app's bridge, when running inside it and it supports in-app reviews. */
const android = (): AndroidBridge | null => {
  const bridge = (window as unknown as { AnkittiAndroid?: AndroidBridge }).AnkittiAndroid;
  return bridge && typeof bridge.requestReview === 'function' ? bridge : null;
};

export const isAndroidApp = () =>
  typeof navigator !== 'undefined' && (navigator.userAgent.includes('AnkittiApp/') || !!android());

/** Call once when a study session finishes with at least one card reviewed. */
export function recordFinishedSession() {
  const s = read();
  s.sessions += 1;
  write(s);
}

/** Whether this is a good moment to ask. */
export function shouldAskForReview(now = Date.now()): boolean {
  const s = read();
  if (s.never || s.asks >= MAX_ASKS) return false;
  if (s.sessions < MIN_SESSIONS) return false;
  if (now - s.firstSeen < MIN_DAYS * DAY) return false;
  if (s.lastAsked && now - s.lastAsked < GAP_DAYS * DAY) return false;
  return true;
}

/** Remember that we asked (or that the person said not now). */
export function markAsked() {
  const s = read();
  s.asks += 1;
  s.lastAsked = Date.now();
  write(s);
}

export function neverAskAgain() {
  const s = read();
  s.never = true;
  write(s);
}

/**
 * In the Android app, hand over to Google Play's in-app review sheet. Google decides whether it
 * actually appears (it has its own quota), so this never shows anything of ours first.
 * Returns false when not in the app.
 */
export function requestNativeReview(): boolean {
  const bridge = android();
  if (!bridge) return false;
  try {
    bridge.requestReview!();
    return true;
  } catch {
    return false;
  }
}

/** Where a "Rate Ankitti" link should go for this person. */
export const reviewLink = () => (isAndroidApp() ? PLAY_URL : TRUSTPILOT_URL);
