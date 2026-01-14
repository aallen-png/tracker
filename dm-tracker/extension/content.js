// Content script for Instagram DM page
console.log('DM Tracker content script loaded on:', window.location.href);

// Session mode state
let sessionModeActive = false;

// Load session mode from storage on init
chrome.storage.local.get(['sessionModeActive'], (result) => {
  sessionModeActive = result.sessionModeActive || false;
  console.log('🔍 Session mode state on load:', sessionModeActive);
  if (sessionModeActive) {
    console.log('📊 Session mode is ACTIVE - DMs will be logged automatically');
  } else {
    console.log('📊 Session mode is INACTIVE - showing notifications instead');
  }
});

// Listen for storage changes (when session mode is toggled in another tab/popup)
chrome.storage.onChanged.addListener((changes, namespace) => {
  if (namespace === 'local' && changes.sessionModeActive) {
    sessionModeActive = changes.sessionModeActive.newValue;
    console.log('🔄 Session mode changed via storage:', sessionModeActive);
  }
});

// Function to check if message has been seen
function checkIfMessageSeen() {
  console.log('👁️ Checking if message has been seen...');

  // Look for "Seen" text indicators in the message thread
  const seenIndicators = [
    // Instagram shows "Seen" or time text after messages
    ...document.querySelectorAll('[role="row"] span, [role="row"] div'),
  ];

  for (const element of seenIndicators) {
    const text = element.textContent.trim().toLowerCase();

    // Check for seen indicators
    if (text === 'seen' ||
        text.startsWith('seen ') ||
        text.includes('· seen') ||
        text.match(/seen\s*\d/)) {  // "Seen 5m ago" pattern
      console.log('✅ Found seen indicator:', text);
      return true;
    }
  }

  console.log('⏸️ Message not seen yet');
  return false;
}

// Function to scrape Instagram DM data
function scrapeInstagramDM() {
  console.log('🔍 DM Tracker: Starting to scrape Instagram DM data...');

  const data = {
    recipientName: null,
    recipientHandle: null,
    messageText: null,
    threadId: null,
    isSeen: false
  };

  try {
    // Try to get recipient name and handle from the page
    // Note: Instagram's DOM structure changes frequently, these selectors may need updates
    console.log('🔍 Looking for recipient name and handle...');

    // Method 1: Try ALL links on the page (not just header)
    const allLinks = document.querySelectorAll('a[href^="/"]');
    console.log(`  Found ${allLinks.length} total profile links on page`);

    for (const link of allLinks) {
      const href = link.getAttribute('href');

      // Extract username from href like "/username/" or "/username"
      const usernameMatch = href.match(/^\/([^\/\?]+)\/?$/);
      if (usernameMatch && usernameMatch[1] &&
          usernameMatch[1] !== 'direct' &&
          usernameMatch[1] !== 'explore' &&
          usernameMatch[1] !== 'accounts' &&
          usernameMatch[1] !== 'stories' &&
          usernameMatch[1] !== 'reels' &&
          usernameMatch[1].length > 1 &&
          usernameMatch[1].length < 50) {

        console.log(`    Checking href: "${href}"`);

        // Get the display name from this link's text
        let nameText = link.textContent.trim();

        // Skip if it's empty or looks like navigation text
        if (nameText &&
            nameText.length > 0 &&
            nameText.length < 100 &&
            !nameText.includes('See all') &&
            !nameText.includes('View profile') &&
            !nameText.includes('Follow')) {

          data.recipientHandle = usernameMatch[1];

          // Clean up the name - remove the handle if it's concatenated
          // Instagram sometimes shows "Display Nameusername" in the link text
          if (nameText.includes(usernameMatch[1])) {
            // Try to remove the handle from the end
            nameText = nameText.replace(usernameMatch[1], '').trim();
            // If nothing left, use the handle
            if (!nameText) {
              nameText = usernameMatch[1];
            }
          }

          data.recipientName = nameText;
          console.log('✅ Found recipient handle from href:', data.recipientHandle);
          console.log('✅ Found recipient name from link:', data.recipientName);
          break;
        }
      }
    }

    // Method 2: If no handle yet, try to get display name from header text
    if (!data.recipientName) {
      const headerSelectors = [
        'header span[dir="auto"]',
        'header div[dir="auto"]',
        '[role="banner"] span',
        'header h1',
        'header h2'
      ];

      console.log('  Looking for display name in header...');
      for (const selector of headerSelectors) {
        const elements = document.querySelectorAll(selector);

        for (const element of elements) {
          if (element && element.textContent) {
            const text = element.textContent.trim();

            // Check if this looks like a display name
            const isLikelyName = text.length > 0 &&
                                 text.length < 100 &&
                                 !text.includes('Instagram') &&
                                 !text.includes('Message') &&
                                 !text.includes('Details') &&
                                 !text.includes('View profile') &&
                                 !text.includes('\n');

            if (isLikelyName && !data.recipientName) {
              data.recipientName = text;
              console.log('✅ Found recipient name:', data.recipientName);
              break;
            }
          }
        }

        if (data.recipientName) break;
      }
    }

    // Method 3: Fallback - if we have name but no handle, use name as handle
    if (!data.recipientHandle && data.recipientName) {
      // Try to convert name to handle-like format
      data.recipientHandle = data.recipientName.toLowerCase().replace(/\s+/g, '_');
      console.log('⚠️ Using name as handle (fallback):', data.recipientHandle);
    }

    // Try to get the last message sent by the user (outgoing message)
    // Look for messages from the right side (user's messages)
    console.log('🔍 Looking for message text...');
    const messageSelectors = [
      'div[role="row"] div[dir="auto"]',
      'div[class*="message"] div[dir="auto"]',
      '[role="row"] > div > div > div > div > div > div > span',
      'div[dir="auto"]'
    ];

    for (const selector of messageSelectors) {
      const messages = document.querySelectorAll(selector);
      console.log(`  Found ${messages.length} elements with selector "${selector}"`);
      if (messages.length > 0) {
        // Get the last few messages and find the most recent outgoing one
        const lastMessages = Array.from(messages).slice(-10);
        console.log(`  Checking last ${lastMessages.length} messages...`);

        for (let i = lastMessages.length - 1; i >= 0; i--) {
          const message = lastMessages[i];
          const text = message.textContent.trim();

          // Skip empty messages or very short ones
          if (text && text.length > 3) {
            // Check if this is an outgoing message (from user)
            // Outgoing messages are typically on the right side
            const rect = message.getBoundingClientRect();
            const isOnRight = rect.right > window.innerWidth * 0.5;
            console.log(`    Message ${i}: "${text.substring(0, 50)}..." (right: ${isOnRight})`);

            if (isOnRight || i === lastMessages.length - 1) {
              data.messageText = text;
              console.log('✅ Found message text:', text.substring(0, 100));
              break;
            }
          }
        }

        if (data.messageText) break;
      }
    }

    // Try to extract thread ID from URL
    const urlMatch = window.location.pathname.match(/\/direct\/t\/(\d+)/);
    if (urlMatch) {
      data.threadId = urlMatch[1];
    }

    // Check if message has been seen
    data.isSeen = checkIfMessageSeen();

  } catch (error) {
    console.error('❌ Error scraping Instagram DM:', error);
  }

  console.log('📊 Final scraped data:', data);
  return data;
}

// Listen for messages from popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'getScrapedData') {
    const scrapedData = scrapeInstagramDM();
    sendResponse({ success: true, data: scrapedData });
  }

  if (request.action === 'setSessionMode') {
    sessionModeActive = request.isActive;
    console.log('📊 Session mode updated:', sessionModeActive ? 'ACTIVE' : 'INACTIVE');
    sendResponse({ success: true });
  }

  return true; // Keep the message channel open for async response
});

// Auto-log DM in session mode
async function autoLogDM() {
  try {
    console.log('🤖 AUTO-LOG STARTED');
    console.log('🤖 Session mode active:', sessionModeActive);

    // Scrape the data
    console.log('🤖 Starting scrape...');
    const scrapedData = scrapeInstagramDM();
    console.log('🤖 Scraped data:', scrapedData);

    // Validate that we have minimum required data
    if (!scrapedData.recipientHandle || !scrapedData.messageText) {
      console.error('❌ Missing required data for auto-log:', scrapedData);
      console.error('  - Has handle?', !!scrapedData.recipientHandle);
      console.error('  - Has message?', !!scrapedData.messageText);
      showAutoLogError('Missing recipient or message data');
      return;
    }

    console.log('✅ Data validation passed');

    // Determine status based on seen indicator
    const status = scrapedData.isSeen ? 'seen' : 'attempted';
    console.log('📊 Setting status to:', status, '(isSeen:', scrapedData.isSeen, ')');

    // Prepare the data
    const formData = {
      recipient_name: scrapedData.recipientName || null,
      recipient_handle: scrapedData.recipientHandle.replace('@', ''),
      platform: 'instagram',
      message_text: scrapedData.messageText,
      sent_timestamp: new Date().toISOString(),
      status: status,
      response_timestamp: null,
      notes: scrapedData.isSeen ? 'Auto-logged via Session Mode (Seen)' : 'Auto-logged via Session Mode',
      organizer_user_id: 1,
      conversation_thread_id: scrapedData.threadId || null
    };

    console.log('📤 Sending to API:', formData);

    // Send to API
    console.log('🌐 Making fetch request to http://localhost:3000/api/dm-logs');
    const response = await fetch('http://localhost:3000/api/dm-logs', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(formData)
    });

    console.log('🌐 Response status:', response.status);
    console.log('🌐 Response ok:', response.ok);

    if (!response.ok) {
      const errorText = await response.text();
      console.error('❌ API error response:', errorText);
      throw new Error(`Failed to save DM log: ${response.status} ${errorText}`);
    }

    const responseData = await response.json();
    console.log('✅ API response data:', responseData);
    console.log('✅ DM auto-logged successfully!');
    showAutoLogSuccess(scrapedData.recipientHandle, scrapedData.isSeen);

  } catch (error) {
    console.error('❌ Error auto-logging DM:', error);
    showAutoLogError(error.message);
  }
}

// Auto-detection - show notification when new message is sent
let lastNotificationTime = 0;
const NOTIFICATION_COOLDOWN = 5000; // 5 seconds cooldown between notifications

function setupAutoDetection() {
  console.log('🔔 Setting up auto-detection for sent messages...');

  // Track the message input field to detect when it's cleared (message sent)
  let lastMessageLength = 0;
  let messageInputObserver = null;

  // Look for the message input field
  const findMessageInput = () => {
    // Instagram uses a contenteditable div for message input
    const inputs = document.querySelectorAll('[contenteditable="true"]');
    for (const input of inputs) {
      // Look for the one that's likely the message input (not search, not other fields)
      const ariaLabel = input.getAttribute('aria-label') || '';
      const placeholder = input.getAttribute('placeholder') || '';

      if (ariaLabel.toLowerCase().includes('message') ||
          placeholder.toLowerCase().includes('message') ||
          input.closest('[role="textbox"]')) {
        return input;
      }
    }
    return null;
  };

  // Monitor the input for changes
  const monitorInput = () => {
    const messageInput = findMessageInput();

    if (messageInput && !messageInputObserver) {
      console.log('📝 Found message input, monitoring for sends...');

      // Use MutationObserver on the input itself
      messageInputObserver = new MutationObserver(() => {
        const currentText = messageInput.textContent || '';
        const currentLength = currentText.trim().length;

        // Message was sent if: we had text before, and now it's empty
        if (lastMessageLength > 0 && currentLength === 0) {
          const now = Date.now();

          if (now - lastNotificationTime > NOTIFICATION_COOLDOWN) {
            console.log('📤 Message sent detected! (input cleared)');
            console.log('🔍 Current session mode state:', sessionModeActive);
            lastNotificationTime = now;

            // Small delay to let Instagram's DOM update
            setTimeout(() => {
              if (sessionModeActive) {
                console.log('✅ Session mode is active - calling autoLogDM()');
                autoLogDM();
              } else {
                console.log('⚠️ Session mode is inactive - showing notification');
                showLogReminder();
              }
            }, 500);
          }
        }

        lastMessageLength = currentLength;
      });

      messageInputObserver.observe(messageInput, {
        childList: true,
        subtree: true,
        characterData: true
      });

      // Also track input events
      messageInput.addEventListener('input', () => {
        const currentText = messageInput.textContent || '';
        lastMessageLength = currentText.trim().length;
      });
    }
  };

  // Initial monitoring
  monitorInput();

  // Re-check for input field periodically (in case user navigates to different DM)
  setInterval(monitorInput, 2000);

  console.log('✅ Auto-detection active (monitoring message input)');
}

// Show a reminder notification to log the DM
function showLogReminder() {
  // Remove existing notification if any
  const existing = document.getElementById('dm-tracker-notification');
  if (existing) {
    existing.remove();
  }

  // Create notification element
  const notification = document.createElement('div');
  notification.id = 'dm-tracker-notification';
  notification.style.cssText = `
    position: fixed;
    top: 60px;
    right: 20px;
    background: linear-gradient(135deg, #0047AB 0%, #003d8f 100%);
    color: white;
    padding: 16px 24px;
    border-radius: 12px;
    box-shadow: 0 8px 24px rgba(0,0,0,0.25);
    z-index: 999999;
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    font-size: 14px;
    font-weight: 500;
    cursor: pointer;
    animation: slideInPulse 0.5s ease-out;
    max-width: 320px;
  `;

  notification.innerHTML = `
    <div style="display: flex; align-items: center; gap: 12px;">
      <div style="font-size: 28px; animation: bounce 1s infinite;">📤</div>
      <div style="flex: 1;">
        <div style="font-weight: 600; margin-bottom: 6px; font-size: 15px;">DM Sent!</div>
        <div style="font-size: 13px; opacity: 0.95; line-height: 1.4;">
          Click the <strong>DM Tracker extension icon</strong> ☝️ (top right of browser) to log this DM
        </div>
      </div>
      <div style="font-size: 20px; opacity: 0.7; margin-left: 8px;">×</div>
    </div>
  `;

  // Add animations
  const style = document.createElement('style');
  style.textContent = `
    @keyframes slideInPulse {
      0% {
        transform: translateX(400px);
        opacity: 0;
      }
      60% {
        transform: translateX(-10px);
      }
      100% {
        transform: translateX(0);
        opacity: 1;
      }
    }
    @keyframes bounce {
      0%, 100% {
        transform: translateY(0);
      }
      50% {
        transform: translateY(-8px);
      }
    }
  `;
  document.head.appendChild(style);

  // Add click handler to dismiss
  notification.addEventListener('click', () => {
    // Dismiss notification
    notification.style.animation = 'slideInPulse 0.3s ease-out reverse';
    setTimeout(() => notification.remove(), 300);
  });

  // Auto-dismiss after 10 seconds
  setTimeout(() => {
    if (notification.parentNode) {
      notification.style.animation = 'slideInPulse 0.3s ease-out reverse';
      setTimeout(() => notification.remove(), 300);
    }
  }, 10000);

  document.body.appendChild(notification);
}

// Show success notification for auto-logged DM
function showAutoLogSuccess(recipientHandle, isSeen = false) {
  const existing = document.getElementById('dm-tracker-notification');
  if (existing) existing.remove();

  const notification = document.createElement('div');
  notification.id = 'dm-tracker-notification';
  notification.style.cssText = `
    position: fixed;
    top: 60px;
    right: 20px;
    background: linear-gradient(135deg, #10b981 0%, #059669 100%);
    color: white;
    padding: 16px 24px;
    border-radius: 12px;
    box-shadow: 0 8px 24px rgba(0,0,0,0.25);
    z-index: 999999;
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    font-size: 14px;
    font-weight: 500;
    cursor: pointer;
    animation: slideInPulse 0.5s ease-out;
    max-width: 320px;
  `;

  const seenBadge = isSeen ? '<span style="background: rgba(59, 130, 246, 0.3); padding: 2px 8px; border-radius: 12px; font-size: 11px; margin-left: 4px;">👁 Seen</span>' : '';

  notification.innerHTML = `
    <div style="display: flex; align-items: center; gap: 12px;">
      <div style="font-size: 28px;">✅</div>
      <div style="flex: 1;">
        <div style="font-weight: 600; margin-bottom: 6px; font-size: 15px;">DM Auto-Logged! ${seenBadge}</div>
        <div style="font-size: 13px; opacity: 0.95; line-height: 1.4;">
          Message to <strong>@${recipientHandle}</strong> saved${isSeen ? ' with seen status' : ' automatically'}
        </div>
      </div>
      <div style="font-size: 20px; opacity: 0.7; margin-left: 8px;">×</div>
    </div>
  `;

  notification.addEventListener('click', () => {
    notification.style.animation = 'slideInPulse 0.3s ease-out reverse';
    setTimeout(() => notification.remove(), 300);
  });

  setTimeout(() => {
    if (notification.parentNode) {
      notification.style.animation = 'slideInPulse 0.3s ease-out reverse';
      setTimeout(() => notification.remove(), 300);
    }
  }, 5000);

  document.body.appendChild(notification);
}

// Show error notification for auto-log failure
function showAutoLogError(errorMsg) {
  const existing = document.getElementById('dm-tracker-notification');
  if (existing) existing.remove();

  const notification = document.createElement('div');
  notification.id = 'dm-tracker-notification';
  notification.style.cssText = `
    position: fixed;
    top: 60px;
    right: 20px;
    background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
    color: white;
    padding: 16px 24px;
    border-radius: 12px;
    box-shadow: 0 8px 24px rgba(0,0,0,0.25);
    z-index: 999999;
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    font-size: 14px;
    font-weight: 500;
    cursor: pointer;
    animation: slideInPulse 0.5s ease-out;
    max-width: 320px;
  `;

  notification.innerHTML = `
    <div style="display: flex; align-items: center; gap: 12px;">
      <div style="font-size: 28px;">⚠️</div>
      <div style="flex: 1;">
        <div style="font-weight: 600; margin-bottom: 6px; font-size: 15px;">Auto-Log Failed</div>
        <div style="font-size: 13px; opacity: 0.95; line-height: 1.4;">
          ${errorMsg}. Please log manually.
        </div>
      </div>
      <div style="font-size: 20px; opacity: 0.7; margin-left: 8px;">×</div>
    </div>
  `;

  notification.addEventListener('click', () => {
    notification.style.animation = 'slideInPulse 0.3s ease-out reverse';
    setTimeout(() => notification.remove(), 300);
  });

  setTimeout(() => {
    if (notification.parentNode) {
      notification.style.animation = 'slideInPulse 0.3s ease-out reverse';
      setTimeout(() => notification.remove(), 300);
    }
  }, 8000);

  document.body.appendChild(notification);
}

// Initialize auto-detection
setupAutoDetection();
console.log('Instagram DM Tracker ready');
