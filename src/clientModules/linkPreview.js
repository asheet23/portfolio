(function () {
  // Docusaurus can evaluate client modules during server rendering.
  if (typeof document === 'undefined') return;

  const cache = new Map();
  let previewIndexPromise = null;
  let activeAnchor = null;
  let showTimer = 0;
  let hideTimer = 0;
  let tooltip = null;

  function getTooltip() {
    if (tooltip) return tooltip;
    tooltip = document.createElement('div');
    tooltip.className = 'portfolio-link-preview';
    tooltip.id = 'portfolio-link-preview';
    tooltip.setAttribute('role', 'tooltip');
    tooltip.hidden = true;
    document.body.appendChild(tooltip);
    return tooltip;
  }

  function getBasePath() {
    const configuredBasePath =
      document.querySelector('meta[name="portfolio-base-url"]')?.content || '/';
    return configuredBasePath.endsWith('/') ? configuredBasePath : configuredBasePath + '/';
  }

  function normalizePath(pathname) {
    const basePath = new URL(getBasePath(), window.location.origin).pathname;
    const sitePath = pathname.startsWith(basePath) ? pathname.slice(basePath.length) : pathname;
    const trimmedPath = sitePath.replace(/^\/+|\/+$/g, '');
    return '/' + trimmedPath;
  }

  function isPreviewable(anchor) {
    if (!anchor || !anchor.href || !anchor.closest('.markdown')) return false;
    try {
      const url = new URL(anchor.href, window.location.href);
      const isDocumentationLink = /\/docs(?:\/|$)/.test(url.pathname);
      const isSamePageAnchor = url.pathname === window.location.pathname && Boolean(url.hash);
      return url.origin === window.location.origin && isDocumentationLink && !isSamePageAnchor;
    } catch {
      return false;
    }
  }

  function loadPreviewIndex() {
    if (!previewIndexPromise) {
      const indexUrl = new URL(getBasePath() + 'docs-previews.json', window.location.origin);
      previewIndexPromise = fetch(indexUrl.href, {headers: {Accept: 'application/json'}})
        .then(response => {
          if (!response.ok) throw new Error('Preview index is unavailable');
          return response.json();
        })
        .catch(error => {
          previewIndexPromise = null;
          throw error;
        });
    }
    return previewIndexPromise;
  }

  function loadPreview(href) {
    if (cache.has(href)) return cache.get(href);
    const request = loadPreviewIndex().then(index => {
      const path = normalizePath(new URL(href, window.location.href).pathname);
      return index[path] || null;
    });
    cache.set(href, request);
    return request;
  }

  function positionTooltip(anchor) {
    const rect = anchor.getBoundingClientRect();
    const tip = getTooltip();
    const left = Math.max(12, Math.min(rect.left, window.innerWidth - tip.offsetWidth - 12));
    const top = rect.bottom + 8 + tip.offsetHeight < window.innerHeight
      ? rect.bottom + 8
      : Math.max(12, rect.top - tip.offsetHeight - 8);
    tip.style.left = left + 'px';
    tip.style.top = top + 'px';
  }

  async function showPreview(anchor) {
    activeAnchor = anchor;
    const tip = getTooltip();
    tip.textContent = 'Loading preview…';
    tip.hidden = false;
    anchor.setAttribute('aria-describedby', tip.id);
    positionTooltip(anchor);

    try {
      const page = await loadPreview(anchor.href);
      if (activeAnchor !== anchor || !anchor.isConnected) return;
      tip.replaceChildren();

      if (!page || !page.excerpt) {
        tip.textContent = 'Preview unavailable';
        positionTooltip(anchor);
        return;
      }

      if (page.title) {
        const heading = document.createElement('strong');
        heading.textContent = page.title;
        tip.appendChild(heading);
      }

      const excerpt = document.createElement('span');
      excerpt.textContent = page.excerpt;
      tip.appendChild(excerpt);
      positionTooltip(anchor);
    } catch {
      if (activeAnchor === anchor) tip.textContent = 'Preview unavailable';
    }
  }

  function hidePreview(anchor) {
    if (anchor && activeAnchor !== anchor) return;
    window.clearTimeout(showTimer);
    window.clearTimeout(hideTimer);
    if (activeAnchor) activeAnchor.removeAttribute('aria-describedby');
    activeAnchor = null;
    if (tooltip) tooltip.hidden = true;
  }

  document.addEventListener('mouseover', event => {
    const anchor = event.target.closest?.('.markdown a[href]');
    if (!isPreviewable(anchor) || anchor.contains(event.relatedTarget)) return;
    window.clearTimeout(hideTimer);
    window.clearTimeout(showTimer);
    showTimer = window.setTimeout(() => showPreview(anchor), 220);
  });

  document.addEventListener('mouseout', event => {
    const anchor = event.target.closest?.('.markdown a[href]');
    if (!isPreviewable(anchor) || anchor.contains(event.relatedTarget) || tooltip?.contains(event.relatedTarget)) return;
    hideTimer = window.setTimeout(() => hidePreview(anchor), 180);
  });

  document.addEventListener('focusin', event => {
    const anchor = event.target.closest?.('.markdown a[href]');
    if (isPreviewable(anchor)) showPreview(anchor);
  });

  document.addEventListener('focusout', event => {
    const anchor = event.target.closest?.('.markdown a[href]');
    if (isPreviewable(anchor)) hideTimer = window.setTimeout(() => hidePreview(anchor), 180);
  });

  document.addEventListener('mouseover', event => {
    if (tooltip?.contains(event.target)) window.clearTimeout(hideTimer);
  });

  document.addEventListener('mouseout', event => {
    if (!tooltip?.contains(event.target) || tooltip.contains(event.relatedTarget)) return;
    hideTimer = window.setTimeout(() => hidePreview(), 180);
  });

  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && activeAnchor) hidePreview(activeAnchor);
  });

  window.addEventListener('scroll', () => {
    if (activeAnchor && tooltip && !tooltip.hidden) positionTooltip(activeAnchor);
  }, {passive: true});
  window.addEventListener('resize', () => {
    if (activeAnchor && tooltip && !tooltip.hidden) positionTooltip(activeAnchor);
  });
})();
