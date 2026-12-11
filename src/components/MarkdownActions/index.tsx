import {useEffect, useRef, useState} from 'react';
import {useLocation} from '@docusaurus/router';
import styles from './styles.module.css';

export default function MarkdownActions() {
  const [status, setStatus] = useState('');
  const menuRef = useRef<HTMLDetailsElement>(null);
  const {pathname} = useLocation();

  useEffect(() => {
    function closeOnOutsideClick(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        menuRef.current.open = false;
      }
    }

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === 'Escape' && menuRef.current?.open) {
        menuRef.current.open = false;
        menuRef.current.querySelector('summary')?.focus();
      }
    }

    document.addEventListener('click', closeOnOutsideClick);
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.removeEventListener('click', closeOnOutsideClick);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, []);

  // Generated API pages have no readable Markdown source.
  if (pathname.includes('/docs/api-reference/')) return null;

  function getMarkdownUrl() {
    const path = window.location.pathname.replace(/\/+$/, '') || '/';
    return path === '/' ? '/index.md' : path + '.md';
  }

  function viewMarkdown() {
    window.open(getMarkdownUrl(), '_blank', 'noopener,noreferrer');
    if (menuRef.current) menuRef.current.open = false;
  }

  async function copyMarkdown() {
    setStatus('Copying…');
    try {
      const response = await fetch(getMarkdownUrl(), {
        headers: {Accept: 'text/markdown, text/plain'},
      });
      if (!response.ok) throw new Error('Markdown source is unavailable.');
      await navigator.clipboard.writeText(await response.text());
      setStatus('Markdown copied');
    } catch {
      setStatus('Could not copy Markdown');
    }
    if (menuRef.current) menuRef.current.open = false;
    window.setTimeout(() => setStatus(''), 2500);
  }

  return (
    <div className={styles.actions}>
      <details ref={menuRef} className={styles.dropdown}>
        <summary className={styles.trigger} aria-label="Open Markdown menu">
          Open Markdown
          <svg viewBox="0 0 16 16" aria-hidden="true" className={styles.chevron}>
            <path d="m4 6 4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </summary>
        <div className={styles.menu} role="group" aria-label="Markdown actions">
          <button type="button" className={styles.menuItem} onClick={viewMarkdown}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="1.8" />
              <path d="M12 10.5v5M12 7.5h.01" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
            <span>View as Markdown</span>
          </button>
          <button type="button" className={styles.menuItem} onClick={copyMarkdown}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <rect x="8" y="8" width="13" height="13" rx="2" fill="none" stroke="currentColor" strokeWidth="1.8" />
              <path d="M16 5V4a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1v11a1 1 0 0 0 1 1h1" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span>Copy Page as Markdown</span>
          </button>
        </div>
      </details>
      <span className={styles.status} role="status" aria-live="polite">{status}</span>
    </div>
  );
}
