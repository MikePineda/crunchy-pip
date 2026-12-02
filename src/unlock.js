// Crunchyroll sets `disablePictureInPicture` on its <video> element. That hides the
// browser's native PiP controls and makes PiP extensions skip the video entirely.
// This content script clears the flag and keeps it cleared if the player re-applies it.
(() => {
  const ATTRIBUTE = 'disablepictureinpicture';

  // Removing the attribute also resets the reflected `disablePictureInPicture`
  // property. The removal fires one more attribute mutation, which is a no-op.
  const unlock = (element) => {
    if (element instanceof HTMLVideoElement && element.hasAttribute(ATTRIBUTE)) {
      element.removeAttribute(ATTRIBUTE);
    }
  };

  const unlockTree = (root) => {
    unlock(root);
    root.querySelectorAll?.('video').forEach(unlock);
  };

  new MutationObserver((mutations) => {
    for (const mutation of mutations) {
      if (mutation.type === 'attributes') {
        unlock(mutation.target);
      } else {
        mutation.addedNodes.forEach((node) => {
          if (node.nodeType === Node.ELEMENT_NODE) unlockTree(node);
        });
      }
    }
  }).observe(document, {
    subtree: true,
    childList: true,
    attributes: true,
    attributeFilter: [ATTRIBUTE],
  });

  unlockTree(document);
})();
