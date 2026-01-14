// Configuration
const API_BASE = 'http://localhost:3000/api';

// DOM elements
const form = document.getElementById('dmLogForm');
const submitBtn = document.getElementById('submitBtn');
const successMessage = document.getElementById('successMessage');
const errorMessage = document.getElementById('errorMessage');
const todayCount = document.getElementById('todayCount');
const openDashboard = document.getElementById('openDashboard');
const refreshData = document.getElementById('refreshData');
const notInstagramWarning = document.getElementById('notInstagramWarning');
const sessionModeToggle = document.getElementById('sessionModeToggle');
const sessionModeStatus = document.getElementById('sessionModeStatus');
const aiSuggestionBox = document.getElementById('aiSuggestionBox');
const suggestionText = document.getElementById('suggestionText');
const suggestionInsights = document.getElementById('suggestionInsights');
const useSuggestionBtn = document.getElementById('useSuggestion');
const refreshSuggestionBtn = document.getElementById('refreshSuggestion');
const suggestionLoading = document.getElementById('suggestionLoading');
const suggestionError = document.getElementById('suggestionError');

// Initialize popup
document.addEventListener('DOMContentLoaded', async () => {
  await loadTodayCount();
  await checkCurrentPage();
  await loadScrapedData();
  await loadSessionMode();
});

// Check if we're on Instagram DMs
async function checkCurrentPage() {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

    if (tab.url && tab.url.includes('instagram.com/direct')) {
      notInstagramWarning.style.display = 'none';
      document.getElementById('platform').value = 'instagram';
    } else {
      notInstagramWarning.style.display = 'block';
    }
  } catch (error) {
    console.error('Error checking page:', error);
  }
}

// Load scraped data from content script
async function loadScrapedData() {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

    console.log('📋 Loading scraped data from tab:', tab.url);

    if (!tab.url || !tab.url.includes('instagram.com/direct')) {
      console.log('⚠️ Not on Instagram DM page');
      return;
    }

    // Request scraped data from content script
    chrome.tabs.sendMessage(tab.id, { action: 'getScrapedData' }, (response) => {
      if (chrome.runtime.lastError) {
        console.log('❌ Content script not ready:', chrome.runtime.lastError);
        return;
      }

      console.log('📦 Received response:', response);

      if (response && response.success) {
        console.log('✅ Populating form with data:', response.data);

        if (response.data.recipientName) {
          document.getElementById('recipientName').value = response.data.recipientName;
          console.log('  ✓ Set name:', response.data.recipientName);
        } else {
          console.log('  ⚠️ No recipient name');
        }

        if (response.data.recipientHandle) {
          document.getElementById('recipientHandle').value = response.data.recipientHandle;
          console.log('  ✓ Set handle:', response.data.recipientHandle);
        } else {
          console.log('  ⚠️ No recipient handle');
        }

        if (response.data.messageText) {
          document.getElementById('messageText').value = response.data.messageText;
          console.log('  ✓ Set message:', response.data.messageText.substring(0, 50) + '...');
        } else {
          console.log('  ⚠️ No message text');
        }

        // Auto-select "seen" status if message has been seen
        if (response.data.isSeen) {
          document.getElementById('status').value = 'seen';
          console.log('  👁 Set status to SEEN (detected read receipt)');
        } else {
          console.log('  ⏸️ Status remains as attempted (not seen yet)');
        }
      } else {
        console.log('❌ Response not successful:', response);
      }
    });
  } catch (error) {
    console.error('❌ Error loading scraped data:', error);
  }
}

// Load today's DM count
async function loadTodayCount() {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const response = await fetch(`${API_BASE}/dm-logs?date_from=${today.toISOString()}`);
    const logs = await response.json();

    todayCount.textContent = `${logs.length} today`;

    // Update badge
    chrome.action.setBadgeText({ text: logs.length.toString() });
    chrome.action.setBadgeBackgroundColor({ color: '#0047AB' });
  } catch (error) {
    console.error('Error loading count:', error);
    todayCount.textContent = '0 today';
  }
}

// Handle form submission
form.addEventListener('submit', async (e) => {
  e.preventDefault();

  // Disable submit button
  submitBtn.disabled = true;
  submitBtn.textContent = 'Saving...';

  // Hide messages
  successMessage.style.display = 'none';
  errorMessage.style.display = 'none';

  try {
    const formData = {
      recipient_name: document.getElementById('recipientName').value || null,
      recipient_handle: document.getElementById('recipientHandle').value.replace('@', ''),
      platform: document.getElementById('platform').value,
      message_text: document.getElementById('messageText').value,
      sent_timestamp: new Date().toISOString(),
      status: document.getElementById('status').value,
      response_timestamp: document.getElementById('status').value === 'responded'
        ? new Date().toISOString()
        : null,
      notes: document.getElementById('notes').value || null,
      organizer_user_id: 1, // TODO: Implement user authentication
      conversation_thread_id: null // TODO: Extract from Instagram
    };

    const response = await fetch(`${API_BASE}/dm-logs`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(formData)
    });

    if (!response.ok) {
      throw new Error('Failed to save DM log');
    }

    // Show success message
    successMessage.style.display = 'block';

    // Clear form
    form.reset();

    // Reload count
    await loadTodayCount();

    // Hide success message after 3 seconds
    setTimeout(() => {
      successMessage.style.display = 'none';
    }, 3000);

  } catch (error) {
    console.error('Error saving DM log:', error);
    errorMessage.style.display = 'block';
    errorMessage.textContent = error.message;
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = 'Save DM Log';
  }
});

// Open dashboard
openDashboard.addEventListener('click', () => {
  chrome.tabs.create({ url: 'http://localhost:5175' });
});

// Refresh data
refreshData.addEventListener('click', async () => {
  await loadTodayCount();
  await loadScrapedData();
});

// Session Mode Management
async function loadSessionMode() {
  try {
    const result = await chrome.storage.local.get(['sessionModeActive']);
    const isActive = result.sessionModeActive || false;

    sessionModeToggle.checked = isActive;
    sessionModeStatus.style.display = isActive ? 'block' : 'none';

    // Notify content script of session mode status
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (tab.url && tab.url.includes('instagram.com/direct')) {
      chrome.tabs.sendMessage(tab.id, {
        action: 'setSessionMode',
        isActive: isActive
      }).catch(() => {
        // Content script not ready, that's okay
      });
    }
  } catch (error) {
    console.error('Error loading session mode:', error);
  }
}

sessionModeToggle.addEventListener('change', async (e) => {
  const isActive = e.target.checked;

  try {
    console.log('🔄 Toggling session mode to:', isActive);

    // Save to storage
    await chrome.storage.local.set({ sessionModeActive: isActive });
    console.log('💾 Saved to storage');

    // Verify it was saved
    const result = await chrome.storage.local.get(['sessionModeActive']);
    console.log('✅ Verified storage:', result);

    // Update UI
    sessionModeStatus.style.display = isActive ? 'block' : 'none';

    // Notify content script
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    console.log('📱 Current tab:', tab.url);

    if (tab.url && tab.url.includes('instagram.com/direct')) {
      chrome.tabs.sendMessage(tab.id, {
        action: 'setSessionMode',
        isActive: isActive
      }, (response) => {
        if (chrome.runtime.lastError) {
          console.log('❌ Could not notify content script:', chrome.runtime.lastError.message);
        } else {
          console.log('✅ Content script notified. Response:', response);
        }
      });
    } else {
      console.log('⚠️ Not on Instagram DM page, content script not notified');
    }

    // Show feedback
    if (isActive) {
      console.log('✅ Session mode activated - DMs will be logged automatically');
      alert('✅ Session Mode ON\n\nAll DMs you send will now be automatically logged!\n\nYou\'ll see a green notification when each DM is saved.');
    } else {
      console.log('⏸️ Session mode deactivated');
      alert('⏸️ Session Mode OFF\n\nDMs will no longer be automatically logged.');
    }
  } catch (error) {
    console.error('Error toggling session mode:', error);
    alert('Error toggling session mode: ' + error.message);
  }
});

// Debug scrape button
const debugBtn = document.getElementById('debugScrape');
if (debugBtn) {
  debugBtn.addEventListener('click', async () => {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

    if (!tab.url || !tab.url.includes('instagram.com/direct')) {
      alert('⚠️ Please open an Instagram DM conversation first!');
      return;
    }

    // Request scraped data from content script
    chrome.tabs.sendMessage(tab.id, { action: 'getScrapedData' }, (response) => {
      if (chrome.runtime.lastError) {
        alert('❌ Error: ' + chrome.runtime.lastError.message + '\n\nMake sure you are on an Instagram DM page and reload the extension.');
        return;
      }

      if (response && response.success) {
        const data = response.data;
        const message = `🔍 Debug Scrape Results:\n\n` +
                       `Name: ${data.recipientName || '❌ Not found'}\n` +
                       `Handle: ${data.recipientHandle || '❌ Not found'}\n` +
                       `Message: ${data.messageText ? data.messageText.substring(0, 50) + '...' : '❌ Not found'}\n` +
                       `Thread ID: ${data.threadId || '❌ Not found'}\n\n` +
                       `Check the Console (F12) for detailed logs!`;

        alert(message);
        console.log('📊 Full scraped data:', data);
      } else {
        alert('❌ Failed to get scraped data. Check console for errors.');
      }
    });
  } catch (error) {
    alert('❌ Error: ' + error.message);
    console.error('Debug error:', error);
  }
  });
}

// AI Suggestion Functions
let currentScrapedData = null;

async function loadAISuggestion() {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

    if (!tab.url || !tab.url.includes('instagram.com/direct')) {
      aiSuggestionBox.style.display = 'none';
      return;
    }

    // Get scraped data
    chrome.tabs.sendMessage(tab.id, { action: 'getScrapedData' }, async (response) => {
      if (chrome.runtime.lastError) {
        console.log('Could not get scraped data:', chrome.runtime.lastError);
        return;
      }

      if (response && response.success && response.data.recipientHandle) {
        currentScrapedData = response.data;

        // Show the suggestion box
        aiSuggestionBox.style.display = 'block';

        // Auto-load suggestion
        await fetchAISuggestion();
      }
    });
  } catch (error) {
    console.error('Error loading AI suggestion:', error);
  }
}

async function fetchAISuggestion() {
  if (!currentScrapedData || !currentScrapedData.recipientHandle) {
    return;
  }

  // Show loading state
  suggestionLoading.style.display = 'flex';
  suggestionText.style.display = 'none';
  suggestionInsights.style.display = 'none';
  useSuggestionBtn.style.display = 'none';
  suggestionError.style.display = 'none';

  try {
    const response = await fetch(`${API_BASE}/message-suggestions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        recipientName: currentScrapedData.recipientName,
        recipientHandle: currentScrapedData.recipientHandle
      })
    });

    if (!response.ok) {
      throw new Error('Failed to get suggestion');
    }

    const data = await response.json();

    // Show suggestion
    suggestionText.textContent = data.suggestion;
    suggestionText.style.display = 'block';

    if (data.insights) {
      suggestionInsights.textContent = '💡 ' + data.insights;
      suggestionInsights.style.display = 'block';
    }

    useSuggestionBtn.style.display = 'block';
    suggestionLoading.style.display = 'none';

  } catch (error) {
    console.error('Error fetching AI suggestion:', error);
    suggestionLoading.style.display = 'none';
    suggestionError.textContent = 'Could not generate suggestion. AI feature may not be configured.';
    suggestionError.style.display = 'block';
  }
}

// Use suggestion button
useSuggestionBtn.addEventListener('click', () => {
  const suggestion = suggestionText.textContent;
  document.getElementById('messageText').value = suggestion;

  // Show feedback
  useSuggestionBtn.textContent = '✓ Added to form!';
  useSuggestionBtn.style.background = 'linear-gradient(135deg, #10b981 0%, #059669 100%)';

  setTimeout(() => {
    useSuggestionBtn.textContent = 'Use This Message';
    useSuggestionBtn.style.background = 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)';
  }, 2000);
});

// Refresh suggestion button
refreshSuggestionBtn.addEventListener('click', () => {
  fetchAISuggestion();
});

// Load AI suggestion on data load
const originalLoadScrapedData = loadScrapedData;
loadScrapedData = async function() {
  await originalLoadScrapedData();
  await loadAISuggestion();
};
