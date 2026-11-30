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

interface FeedbackButtonProps {
  /** Where in the app the person is, so a bug report says which screen it came from. */
  page: string;
}

/** A small floating button that opens a form for ideas, bug reports and notes to the team. */
export const FeedbackButton: React.FC<FeedbackButtonProps> = ({ page }) => {
  const [open, setOpen] = useState(false);
  const [type, setType] = useState<FeedbackType>('idea');
  const [message, setMessage] = useState('');
  const [contactOk, setContactOk] = useState(false);
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent'>('idle');
  const [error, setError] = useState<string | null>(null);

  // Start fresh each time after a sent message; keep an unsent draft if the dialog was just closed.
  useEffect(() => {
    if (open && status === 'sent') {
      setType('idea');
      setMessage('');
      setContactOk(false);
      setStatus('idle');
    }
    if (open) setError(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const trimmed = message.trim();
  const canSend = trimmed.length > 0 && trimmed.length <= MAX_LENGTH && status !== 'sending';

  const send = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!canSend) return;
    setStatus('sending');
    setError(null);
    try {
      await api.sendFeedback({ type, message: trimmed, contactOk, page, app: appKind() });
      setStatus('sent');
      sounds.playRating(4);
    } catch (err: any) {
      setStatus('idle');
      setError(navigator.onLine ? err?.message || 'Could not send your feedback. Please try again.' : 'You’re offline. Please try again once you’re back online.');
    }
  };

  const current = TYPES.find((t) => t.value === type)!;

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

      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        size="sm"
        tint="var(--c-lilac)"
        title={status === 'sent' ? 'Thank you!' : 'Send feedback'}
        description={status === 'sent' ? undefined : 'Tell us what to fix, improve or add. We read every message.'}
        busy={status === 'sending'}
        footer={
          status === 'sent' ? (
            <button className="st-btn st-btn-primary" onClick={() => setOpen(false)}>Close</button>
          ) : (
            <>
              <button className="st-btn st-btn-secondary" onClick={() => setOpen(false)} disabled={status === 'sending'}>Cancel</button>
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
              {contactOk && ' We may write back to the email on your account.'}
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
                <span className="st-option-sub">We’ll only use the email on your account, and only about this message.</span>
              </span>
            </label>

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
    </>
  );
};
