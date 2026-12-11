import React, {useCallback, useEffect, useRef, useState, type FormEvent, type ReactNode} from 'react';
import {useLocation} from '@docusaurus/router';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import styles from './styles.module.css';

type FeedbackStatus = 'idle' | 'sending' | 'sent' | 'error';

type FeedbackPayload = {
  rating: 'Yes' | 'No';
  comment: string;
  email: string;
  page: string;
  pageTitle: string;
  website: string;
};

export default function FeedbackWidget(): ReactNode {
  const {siteConfig} = useDocusaurusContext();
  const {pathname} = useLocation();
  const endpoint = (siteConfig.customFields as {feedbackEndpoint?: string} | undefined)
    ?.feedbackEndpoint;
  const [isOpen, setIsOpen] = useState(false);
  const [helpful, setHelpful] = useState<'yes' | 'no' | ''>('');
  const [message, setMessage] = useState('');
  const [email, setEmail] = useState('');
  const [website, setWebsite] = useState('');
  const [status, setStatus] = useState<FeedbackStatus>('idle');
  const submissionId = useRef(0);

  const resetForm = useCallback(() => {
    submissionId.current += 1;
    setIsOpen(false);
    setHelpful('');
    setMessage('');
    setEmail('');
    setWebsite('');
    setStatus('idle');
  }, []);

  useEffect(() => {
    resetForm();
  }, [pathname, resetForm]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!helpful || !endpoint || status === 'sending') {
      if (!endpoint) setStatus('error');
      return;
    }

    const currentSubmission = submissionId.current + 1;
    submissionId.current = currentSubmission;
    setStatus('sending');

    const payload: FeedbackPayload = {
      rating: helpful === 'yes' ? 'Yes' : 'No',
      comment: message.trim(),
      email: email.trim(),
      page: window.location.href.slice(0, 500),
      pageTitle: document.title.slice(0, 200),
      website: website.trim(),
    };

    try {
      // Apps Script does not expose a readable CORS response. The server validates
      // and stores the request; this browser can only confirm that it was sent.
      await fetch(endpoint, {
        method: 'POST',
        mode: 'no-cors',
        headers: {'Content-Type': 'text/plain;charset=utf-8'},
        body: JSON.stringify(payload),
      });
      if (submissionId.current === currentSubmission) setStatus('sent');
    } catch {
      if (submissionId.current === currentSubmission) setStatus('error');
    }
  }

  return (
    <div className={styles.widget}>
      {isOpen && (
        <section
          id="feedback-panel"
          className={styles.panel}
          aria-labelledby="feedback-title"
          aria-describedby="feedback-privacy"
        >
          <div className={styles.panelHeader}>
            <div>
              <h2 id="feedback-title" className={styles.title}>Was this page helpful?</h2>
              <p className={styles.intro}>Your feedback helps improve this documentation.</p>
            </div>
            <button
              className={styles.closeButton}
              type="button"
              aria-label="Close feedback form"
              onClick={resetForm}
            >
              ×
            </button>
          </div>

          {status === 'sent' ? (
            <div className={styles.success} role="status">
              Thanks for your feedback!
            </div>
          ) : (
            <form onSubmit={handleSubmit}>
              <fieldset className={styles.ratingGroup} disabled={status === 'sending'}>
                <legend className={styles.visuallyHidden}>Was this page helpful?</legend>
                <button
                  className={helpful === 'yes' ? styles.selected : styles.ratingButton}
                  type="button"
                  aria-pressed={helpful === 'yes'}
                  onClick={() => setHelpful('yes')}
                >
                  Yes
                </button>
                <button
                  className={helpful === 'no' ? styles.selected : styles.ratingButton}
                  type="button"
                  aria-pressed={helpful === 'no'}
                  onClick={() => setHelpful('no')}
                >
                  No
                </button>
              </fieldset>

              <label className={styles.label} htmlFor="feedback-message">
                What could be better? <span className={styles.optional}>(optional)</span>
              </label>
              <textarea
                id="feedback-message"
                className={styles.textarea}
                rows={3}
                maxLength={2000}
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                placeholder="Share a suggestion or point out what was unclear."
                disabled={status === 'sending'}
              />

              <label className={styles.label} htmlFor="feedback-email">
                Email <span className={styles.optional}>(optional)</span>
              </label>
              <input
                id="feedback-email"
                className={styles.input}
                type="email"
                autoComplete="email"
                maxLength={254}
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@example.com"
                disabled={status === 'sending'}
              />
              <p id="feedback-privacy" className={styles.privacy}>
                We collect your rating, optional comment and email, the page URL and title, and the
                submission time. Responses are stored in a private Google Sheet and kept for one
                year, then deleted. To request earlier deletion, contact me on{' '}
                <a href="https://in.linkedin.com/in/asheetjenaofficial" target="_blank" rel="noreferrer">
                  LinkedIn
                </a>
                . Your email is used only to follow up about your feedback.
              </p>

              <div className={styles.honeypot} aria-hidden="true">
                <label htmlFor="feedback-website">Leave this field empty</label>
                <input
                  id="feedback-website"
                  name="website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={website}
                  onChange={(event) => setWebsite(event.target.value)}
                />
              </div>

              {status === 'error' && (
                <p className={styles.error} role="alert">
                  {endpoint
                    ? 'The feedback request could not be sent. Please try again.'
                    : 'The feedback form is not configured yet.'}
                </p>
              )}

              <button
                className={styles.submitButton}
                type="submit"
                disabled={!helpful || status === 'sending'}
              >
                {status === 'sending' ? 'Sending…' : 'Send feedback'}
              </button>
            </form>
          )}
        </section>
      )}

      <button
        className={styles.toggle}
        type="button"
        aria-expanded={isOpen}
        aria-controls="feedback-panel"
        onClick={() => (isOpen ? resetForm() : setIsOpen(true))}
      >
        <span className={styles.toggleLabel}>
          {isOpen ? 'Close' : 'Feedback'}
        </span>
      </button>
    </div>
  );
}
