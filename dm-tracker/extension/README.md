# DM Tracker Chrome Extension

Chrome extension for tracking Instagram DM outreach (V1 - Manual trigger).

## Features (V1)

- Manual DM logging with one-click popup
- Auto-scrapes recipient handle from Instagram DM page
- Auto-scrapes message text from conversation
- Badge counter showing DMs logged today
- Quick status updates (Attempted, Responded, Blocked)
- Notes field for additional context

## Installation

### Load Unpacked Extension (Development)

1. Open Chrome and navigate to `chrome://extensions/`
2. Enable "Developer mode" (toggle in top-right)
3. Click "Load unpacked"
4. Select the `extension` folder from this project
5. The extension icon should appear in your toolbar

### Create Icons

The extension needs icons in the `icons/` directory:
- `icon16.png` - 16x16 pixels
- `icon48.png` - 48x48 pixels
- `icon128.png` - 128x128 pixels

You can create simple placeholder icons or design custom ones.

## Usage

1. Navigate to an Instagram DM conversation (`https://www.instagram.com/direct/t/...`)
2. Send your outreach message
3. Click the DM Tracker extension icon in your toolbar
4. The form will be pre-populated with:
   - Recipient handle (scraped from page)
   - Message text (scraped from conversation)
   - Current timestamp
   - Platform (Instagram)
5. Verify/edit the information and add notes if needed
6. Click "Save DM Log"
7. The DM is saved to your database and dashboard

## Configuration

Update the `API_BASE` constant in `popup.js` if your backend is running on a different URL:

```javascript
const API_BASE = 'http://localhost:3000/api';
```

## Permissions

The extension requires:
- `storage` - Store user preferences
- `activeTab` - Access current tab to scrape Instagram data
- `https://www.instagram.com/*` - Access Instagram pages
- `http://localhost:3000/*` - Connect to backend API

## Technical Details

### Files

- `manifest.json` - Extension configuration (Manifest V3)
- `popup.html` - Popup UI for manual logging
- `popup.css` - Popup styles
- `popup.js` - Popup logic and API communication
- `content.js` - Content script for scraping Instagram DMs
- `background.js` - Background service worker

### Instagram DOM Scraping

The `content.js` file attempts to scrape data from Instagram's DOM structure. Note that Instagram frequently updates their UI, so the selectors may need periodic updates.

Current selectors target:
- Recipient handle from header elements
- Last outgoing message from conversation thread
- Thread ID from URL

## V2 Features (Not Yet Implemented)

- Auto-detection of sent messages
- Auto-detection of responses
- Background monitoring of conversations
- Notifications when prospects respond
- Multi-platform support (Twitter, TikTok)

## Troubleshooting

### Extension not loading data

1. Make sure you're on an Instagram DM page
2. Check that the backend API is running (`http://localhost:3000`)
3. Open Chrome DevTools → Console to check for errors

### Scraping not working

Instagram's DOM structure changes frequently. If auto-scraping fails:
1. Manually enter the recipient handle and message
2. Update the selectors in `content.js` to match Instagram's current structure

### CORS errors

Make sure your backend has CORS enabled for `chrome-extension://` origins.
