// Toolbar button and keyboard shortcut (via `_execute_action`) both land here.
chrome.action.onClicked.addListener(async (tab) => {
  try {
    // The player lives in an iframe, so inject into every frame; frames without a
    // playable video simply do nothing.
    await chrome.scripting.executeScript({
      target: { tabId: tab.id, allFrames: true },
      func: togglePictureInPicture,
    });
  } catch (error) {
    // Expected on tabs outside crunchyroll.com, where we have no host permission.
    console.debug('[crunchy-pip] could not inject:', error.message);
  }
});

// Runs inside the page frame. Must be self-contained: it is serialized by executeScript.
function togglePictureInPicture() {
  if (document.pictureInPictureElement) {
    document.exitPictureInPicture();
    return;
  }

  const area = (video) => {
    const rect = video.getBoundingClientRect();
    return rect.width * rect.height;
  };

  const [video] = Array.from(document.querySelectorAll('video'))
    .filter((candidate) => candidate.readyState > 0)
    .sort((a, b) => area(b) - area(a));

  if (!video) return;

  // Same unlock as src/unlock.js, in case the player re-applied the flag just now.
  video.removeAttribute('disablepictureinpicture');
  video.requestPictureInPicture().catch((error) => {
    console.warn('[crunchy-pip] requestPictureInPicture failed:', error);
  });
}
