/*
 * Site settings. These are PUBLIC IDs, not secrets — never put API keys or passwords here.
 * Leave a value empty ('') to switch that feature off.
 */
window.EXPO_CONFIG = {
  GA4_ID: '',            // e.g. 'G-XXXXXXXXXX'  (Google Analytics 4 measurement ID)
  META_PIXEL_ID: '',     // e.g. '123456789012345' (Meta Pixel ID)
  // Optional: a Google Apps Script web-app URL that appends rows to a Google Sheet.
  // Netlify Forms stays the main backend; this is an extra copy only.
  SHEET_WEBHOOK_URL: ''
};
