// Background service worker for DM Tracker extension

console.log('DM Tracker background service worker loaded');

// Initialize extension
chrome.runtime.onInstalled.addListener(() => {
  console.log('DM Tracker extension installed');

  // Set default badge
  chrome.action.setBadgeText({ text: '0' });
  chrome.action.setBadgeBackgroundColor({ color: '#0047AB' });
});

// Listen for messages from content script or popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'updateBadge') {
    chrome.action.setBadgeText({ text: request.count.toString() });
    sendResponse({ success: true });
  }

  if (request.action === 'dmLogged') {
    // Handle DM logged event (for V2 features like notifications)
    console.log('DM logged:', request.data);
    sendResponse({ success: true });
  }

  if (request.action === 'openPopup') {
    // Try to open the extension popup
    // Note: This only works if called from user interaction
    chrome.action.openPopup()
      .then(() => {
        console.log('✅ Popup opened');
        sendResponse({ success: true });
      })
      .catch((error) => {
        console.log('⚠️ Could not open popup programmatically:', error.message);
        // Fallback: Show a notification or badge to remind user
        chrome.action.setBadgeText({ text: '!' });
        chrome.action.setBadgeBackgroundColor({ color: '#ef4444' });
        sendResponse({ success: false, error: error.message });
      });
    return true; // Keep channel open for async response
  }

  return true;
});

// V2 Feature: Periodic check for responses
// This would periodically check logged conversations for new responses
function setupPeriodicCheck() {
  // TODO: Implement periodic checking (V2 feature)
  // chrome.alarms.create('checkResponses', { periodInMinutes: 30 });
  console.log('Periodic checking not yet implemented (V2 feature)');
}

// V2 Feature: Listen for alarms
chrome.alarms?.onAlarm.addListener((alarm) => {
  if (alarm.name === 'checkResponses') {
    // Check for new responses in logged conversations
    console.log('Checking for responses...');
    // TODO: Implement response checking
  }
});

// Handle tab updates to detect Instagram DM pages
chrome.tabs.onUpdated.addListener(async (tabId, changeInfo, tab) => {
  if (changeInfo.status === 'complete' && tab.url) {
    if (tab.url.includes('instagram.com/direct')) {
      console.log('Instagram DM page detected - enabling and opening sidebar');

      // Enable side panel for this tab
      await chrome.sidePanel.setOptions({
        tabId: tabId,
        enabled: true
      });

      // Try to automatically open the side panel
      try {
        await chrome.sidePanel.open({ tabId: tabId });
        console.log('✅ Sidebar opened automatically');
      } catch (error) {
        console.log('⚠️ Could not auto-open sidebar (may require user gesture):', error.message);
        // Set badge to remind user to open sidebar
        chrome.action.setBadgeText({ text: '📤', tabId: tabId });
        chrome.action.setBadgeBackgroundColor({ color: '#0047AB', tabId: tabId });
      }
    } else {
      // Disable side panel on non-Instagram pages
      await chrome.sidePanel.setOptions({
        tabId: tabId,
        enabled: false
      });
    }
  }
});
