chrome.runtime.onInstalled.addListener(() => {
  chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: false }).catch(() => {});
});
chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message?.type !== "SAHIKADAM_OPEN_PANEL") return;
  chrome.sidePanel.open({ windowId: message.windowId }).then(
    () => sendResponse({ ok: true }),
    error => sendResponse({ ok: false, error: String(error) })
  );
  return true;
});
