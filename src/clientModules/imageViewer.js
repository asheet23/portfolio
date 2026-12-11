(function () {
  // Docusaurus can evaluate client modules during server rendering.
  if (typeof document === 'undefined') return;

  let overlay = null;
  let sourceImage = null;
  let sourceHadTabIndex = false;
  let previousOverflow = '';

  function closeViewer() {
    if (!overlay) return;
    overlay.remove();
    overlay = null;
    document.documentElement.style.overflow = previousOverflow;
    if (sourceImage) {
      sourceImage.focus();
      if (!sourceHadTabIndex) sourceImage.removeAttribute('tabindex');
    }
    sourceImage = null;
  }

  function findViewerImage(target) {
    const image = target.closest?.('.markdown img:not(.no-zoom)');
    return image && !image.closest('a') ? image : null;
  }

  function prepareImages(root) {
    root.querySelectorAll?.('.markdown img:not(.no-zoom)').forEach(image => {
      if (image.closest('a') || image.hasAttribute('tabindex')) return;
      image.tabIndex = 0;
      image.setAttribute('role', 'button');
      image.setAttribute('aria-label', (image.alt || 'Documentation image') + ' — open larger image');
    });
  }

  function openViewer(image) {
    sourceImage = image;
    sourceHadTabIndex = image.hasAttribute('tabindex');
    if (!sourceHadTabIndex) image.setAttribute('tabindex', '-1');
    previousOverflow = document.documentElement.style.overflow;
    overlay = document.createElement('div');
    overlay.className = 'portfolio-image-viewer';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-label', image.alt ? 'Image: ' + image.alt : 'Expanded documentation image');
    overlay.tabIndex = -1;

    const closeButton = document.createElement('button');
    closeButton.className = 'portfolio-image-viewer__close';
    closeButton.type = 'button';
    closeButton.setAttribute('aria-label', 'Close image viewer');
    closeButton.textContent = '×';

    const largeImage = document.createElement('img');
    largeImage.className = 'portfolio-image-viewer__image';
    largeImage.src = image.currentSrc || image.src;
    largeImage.alt = image.alt || '';

    closeButton.addEventListener('click', closeViewer);
    overlay.addEventListener('click', event => {
      if (event.target === overlay) closeViewer();
    });
    overlay.addEventListener('keydown', event => {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeViewer();
      } else if (event.key === 'Tab') {
        event.preventDefault();
        closeButton.focus();
      }
    });

    overlay.append(closeButton, largeImage);
    document.body.appendChild(overlay);
    document.documentElement.style.overflow = 'hidden';
    closeButton.focus();
  }

  document.addEventListener('click', event => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const image = findViewerImage(event.target);
    if (!image) return;
    event.preventDefault();
    openViewer(image);
  });

  document.addEventListener('keydown', event => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    const image = findViewerImage(event.target);
    if (!image) return;
    event.preventDefault();
    openViewer(image);
  });

  prepareImages(document);
  const observer = new MutationObserver(records => {
    records.forEach(record => record.addedNodes.forEach(node => {
      if (node.nodeType === Node.ELEMENT_NODE) prepareImages(node);
    }));
  });
  if (document.body) observer.observe(document.body, {childList: true, subtree: true});
})();
