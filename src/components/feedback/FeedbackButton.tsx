import React, { useEffect, useState } from 'react';
import { CheckCircle2, AlertCircle, MessageCircleHeart } from 'lucide-react';
import { Dialog, Field } from '../studio/Dialog';
import { api } from '../../services/api';
import { sounds } from '../../services/audio';
import { isAndroidApp } from '../../services/nativeApp';

type FeedbackType = 'idea' | 'bug' | 'other';

const MAX_LENGTH = 2000;

const TYPES: { value: FeedbackType; label: string; placeholder: string }[] = [
  { value: 'idea', label: 'Idea', placeholder: 'What would make Ankitti better for you?' },
  { value: 'bug', label: 'Bug', placeholder: 'What happened, and what did you expect to happen?' },
  { value: 'other', label: 'Other', placeholder: 'Anything you’d like to tell us.' },
];

function appKind(): string {
  if (isAndroidApp()) return 'android';
  if (window.matchMedia('(display-mode: standalone)').matches || (navigator as any).standalone === true) return 'pwa';
  return 'web';
}

interface FeedbackDialogProps {
  isOpen: boolean;
  onClose: () => void;
  /** Where in the app the person is, so a bug report says which screen it came from. */
  page: string;
  /** Whether the learner is currently signed into an account. */
  isSignedIn?: boolean;
}

/** Feedback modal usable by both signed-in learners and guests. */
export const FeedbackDialog: React.FC<FeedbackDialogProps> = ({ isOpen, onClose, page, isSignedIn = true }) => {
  const [type, setType] = useState<FeedbackType>('idea');
  const [message, setMessage] = useState('');
  const [contactOk, setContactOk] = useState(false);
  const [replyEmail, setReplyEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent'>('idle');
  const [error, setError] = useState<string | null>(null);

  // Start fresh each time after a sent message; keep an unsent draft if the dialog was just closed.
  useEffect(() => {
    if (isOpen && status === 'sent') {
      setType('idea');
      setMessage('');
      setContactOk(false);
      setReplyEmail('');
      setStatus('idle');
    }
    if (isOpen) setError(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  const trimmed = message.trim();
  const trimmedEmail = replyEmail.trim();
  const canSend = trimmed.length > 0 && trimmed.length <= MAX_LENGTH && status !== 'sending';

  const send = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!canSend) return;
    setStatus('sending');
    setError(null);
    try {
      await api.sendFeedback({
        type,
        message: trimmed,
        contactOk: isSignedIn ? contactOk : contactOk && Boolean(trimmedEmail),
        replyEmail: !isSignedIn && contactOk && trimmedEmail ? trimmedEmail : undefined,
        page,
        app: appKind(),
      });
      setStatus('sent');
      sounds.playRating(4);
    } catch (err: any) {
      setStatus('idle');
      setError(navigator.onLine ? err?.message || 'Could not send your feedback. Please try again.' : 'You’re offline. Please try again once you’re back online.');
    }
  };

  const current = TYPES.find((t) => t.value === type)!;

  return (
    <Dialog
      open={isOpen}
      onClose={onClose}
      size="sm"
      tint="var(--c-lilac)"
      title={status === 'sent' ? 'Thank you!' : 'Send feedback'}
      description={status === 'sent' ? undefined : 'Tell us what to fix, improve or add. We read every message.'}
      busy={status === 'sending'}
      footer={
        status === 'sent' ? (
          <button className="st-btn st-btn-primary" onClick={onClose}>Close</button>
        ) : (
          <>
            <button className="st-btn st-btn-secondary" onClick={onClose} disabled={status === 'sending'}>Cancel</button>
            <button className="st-btn st-btn-primary" onClick={() => send()} disabled={!canSend}>
              {status === 'sending' ? <><span className="st-spinner" aria-hidden="true" /> Sending…</> : 'Send'}
            </button>
          </>
        )
      }
    >
      {status === 'sent' ? (
        <div className="st-alert st-alert-ok" role="status">
          <CheckCircle2 size={20} />
          <span>
            Your message reached us. It really helps us decide what to work on next.
            {contactOk && (isSignedIn || trimmedEmail) && ' We may write back if we need details.'}
          </span>
        </div>
      ) : (
        <form onSubmit={send} style={{ display: 'grid', gap: 18 }}>
          <Field label="What is it about?">
            <div className="st-seg" role="group" aria-label="Feedback type">
              {TYPES.map((t) => (
                <button key={t.value} type="button" aria-pressed={type === t.value} onClick={() => setType(t.value)}>
                  {t.label}
                </button>
              ))}
            </div>
          </Field>

          <Field
            label="Your message"
            htmlFor="feedback-message"
            hint={
              <span style={{ color: message.length > MAX_LENGTH ? 'var(--c-error-text)' : undefined }}>
                {message.length}/{MAX_LENGTH}
              </span>
            }
          >
            <textarea
              id="feedback-message"
              className="st-text"
              rows={5}
              maxLength={MAX_LENGTH}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder={current.placeholder}
            />
          </Field>

          <label className="st-option" style={{ cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={contactOk}
              onChange={(e) => setContactOk(e.target.checked)}
              style={{ width: 20, height: 20, accentColor: 'var(--c-pink)' }}
            />
            <span>
              <span className="st-option-title">You can email me about this</span>
              <span className="st-option-sub">
                {isSignedIn
                  ? 'We’ll only use the email on your account, and only about this message.'
                  : 'Optional — leave an email below if you’d like a reply.'}
              </span>
            </span>
          </label>

          {!isSignedIn && contactOk && (
            <Field label="Your email (optional)" htmlFor="feedback-email">
              <input
                id="feedback-email"
                className="st-text"
                type="email"
                value={replyEmail}
                onChange={(e) => setReplyEmail(e.target.value)}
                placeholder="you@example.com"
                maxLength={120}
              />
            </Field>
          )}

          {error && (
            <div className="st-alert st-alert-error" role="alert">
              <AlertCircle size={20} />
              <span>{error}</span>
            </div>
          )}
          <button type="submit" hidden />
        </form>
      )}
    </Dialog>
  );
};

interface FeedbackButtonProps {
  /** Where in the app the person is, so a bug report says which screen it came from. */
  page: string;
  isSignedIn?: boolean;
}

/** A small floating button that opens a form for ideas, bug reports and notes to the team. */
export const FeedbackButton: React.FC<FeedbackButtonProps> = ({ page, isSignedIn = true }) => {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        className="st-feedback-fab"
        onClick={() => { sounds.playClick(); setOpen(true); }}
        aria-label="Send feedback"
        title="Ideas or problems? Tell us"
      >
        <MessageCircleHeart size={19} strokeWidth={2.4} />
        <span>Feedback</span>
      </button>

      <FeedbackDialog isOpen={open} onClose={() => setOpen(false)} page={page} isSignedIn={isSignedIn} />
    </>
  );
};
