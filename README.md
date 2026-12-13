# WA AI Reply: AI Auto Reply for WhatsApp Web (Chrome Extension)

Free and open source Chrome extension by **Rameez Scripts**. When a customer writes to you on WhatsApp Web, it drafts the reply from your own business info, prices and policies with the AI you pick: **ChatGPT, Claude, Gemini or Grok** (with your own API key), or your own server. Every reply waits for your Send, and you can edit or skip it. When a question needs a person, it pauses that chat and alerts you.

It also takes orders with exact totals, books appointment slots, screens leads, reads voice notes and photos, checks payment screenshots, keeps short notes about each customer and can back everything up to the user's own Google Sheet.

- Manifest V3, plain JavaScript, no build step, no server of its own
- No licence lock: change it, put your own name and logo on it, publish your own version
- Ready-made version on the Chrome Web Store: search for "WA AI Reply"
- Like it? [Support the project with a donation](https://rameezscripts.com/donate.php)

---

## 1. Try it in 2 minutes (no setup)

1. Download this repo (green **Code** button, **Download ZIP**) and unzip it into a folder you will keep.
2. Open `chrome://extensions` in Chrome, turn on **Developer mode** (top right) and press **Load unpacked**. Pick the unzipped folder.
3. Open https://web.whatsapp.com, click the extension icon and follow the setup wizard.
4. On the **AI engine** page, paste your own API key (OpenAI, Anthropic, Google Gemini or xAI). The AI company bills you directly.

Everything works now except **Sign in with Google** (the Google Sheet backup). That part needs your own Google credentials, steps 2 and 3 below.

## 2. Host the Google sign-in page

Google sends the user back to a web page after sign-in. That page passes Google's answer straight to the extension inside the browser (nothing is stored or sent to a server).

1. Upload `auth/ext-auth.html` to any HTTPS website you own, for example `https://yourdomain.com/ext-auth.html`. Free options: GitHub Pages, Netlify, Cloudflare Pages.
2. Open that address in your browser. You should see "This page finishes the Google sign-in…". That means it works.

One page works for every copy of your extension (unpacked or from the Store), because the extension ID travels inside the sign-in request.

## 3. Create your Google credentials

1. Go to https://console.cloud.google.com and create a new project (for example "My WA Reply").
2. **APIs & Services > Library**: enable **Google Drive API** and **Google Sheets API**.
3. **APIs & Services > OAuth consent screen** (Google Auth Platform):
   - User type **External**, app name, your support email, your logo if you like.
   - Scopes: `openid`, `email`, `profile` and `https://www.googleapis.com/auth/drive.file`. `drive.file` is a non-sensitive scope: the extension can open only the Sheet it made itself, never the user's other files.
   - While the app is in **Testing**, add your own Gmail under **Test users**. Press **Publish app** when you are ready for everyone.
   - Privacy policy link: host your own copy of `privacy.html` (change the name and contact details in it first).
4. **APIs & Services > Credentials > Create credentials > OAuth client ID**:
   - Application type: **Web application**
   - **Authorized redirect URIs**: the exact address from step 2, for example `https://yourdomain.com/ext-auth.html`
   - Press **Create** and copy the **Client ID** (it ends in `.apps.googleusercontent.com`). The client secret is not used.
5. Open `js/gsync.js` and put your two values at the top:

```js
const CLIENT = 'YOUR_CLIENT_ID.apps.googleusercontent.com'; // your Client ID from step 4
const BACK = 'https://YOUR_DOMAIN/ext-auth.html';           // your page from step 2
```

6. On `chrome://extensions` press the reload icon on the extension, open its settings, **Google account** page, **Continue with Google**. Your Sheet appears in your Google Drive.

If you see "Google sign-in is not set up in this copy yet", the placeholders above are still there. If Google shows `redirect_uri_mismatch`, the address in step 4 does not match `BACK` exactly (check https, www and the file name).

## 4. Make it yours

- **Name and description**: `manifest.json` (`name`, `description`) and the texts in `options.html`, `popup.html`, `sidepanel.html`
- **Icons**: replace the files in `icons/` (16, 32, 48, 128 px PNG)
- **Privacy policy**: `privacy.html`, put your own name and contact details
- **Version**: `manifest.json` `version`, and the footer line in `options.html`

## 5. Build the Chrome Web Store zip

Needs `bash`, `node` and `python3` (Linux, macOS, or Windows with WSL / Git Bash).

```bash
bash tools/check.sh   # syntax, manifest and file checks
bash tools/pack.sh    # writes the zip into dist/
```

`tools/pack.sh` sets `STORE_BUILD = true` in `js/build.js` inside the zip. The Store copy never sends an AI reply without the user's Send, as the Chrome Web Store policy expects. Upload the zip that `pack.sh` names as the store build.

## 6. Publish on the Chrome Web Store

1. Open https://chrome.google.com/webstore/devconsole and register as a developer (Google asks for a one-time registration fee).
2. **New item**: upload the zip from step 5.
3. **Store listing**: description, at least one 1280x800 screenshot, a 128x128 icon, category **Productivity** or **Communication**.
4. **Privacy practices**:
   - Single purpose: "Drafts AI replies to the user's WhatsApp Web messages for the user to review and send."
   - Permission justifications, one line each, for example:
     - `storage`, `unlimitedStorage`: saves the user's settings, orders and customers in the browser
     - `identity`: optional Google sign-in to back up the user's own data to a Google Sheet in their own Drive
     - `alarms`: keeps alerts and the user's own portal in step while the bot is on
     - `notifications`: alerts the user when a chat needs a person
     - `offscreen`: plays the alert sound
     - `sidePanel`: shows the reply panel beside WhatsApp Web
     - host permissions: the AI companies the user picks and WhatsApp Web
   - Data usage: tick what your copy really handles (customer details inside orders, the user's AI keys kept in the browser) and the three certifications.
   - Privacy policy URL: your hosted `privacy.html`.
5. **Submit for review**. Google usually answers within a few days. After approval, your Store extension has a new ID. Your sign-in page from step 2 keeps working without changes.

## Project layout

| Path | What it is |
|---|---|
| `manifest.json` | Extension manifest (MV3) |
| `js/background.js` | Service worker: AI calls, orders, bookings, alerts |
| `js/content.js`, `lib/` | WhatsApp Web bridge |
| `js/gsync.js` | Google sign-in and Google Sheet backup |
| `options.html`, `js/options.js` | Settings app |
| `popup.html`, `sidepanel.html` | Popup and side panel |
| `auth/ext-auth.html` | The sign-in page you host (step 2) |
| `kit/` | Optional PHP endpoint for "My portal" |
| `tools/` | Check and pack scripts |

## Support the project

WA AI Reply and its source code are free. If it saves you time, a small donation keeps it updated:

**[Donate on rameezscripts.com](https://rameezscripts.com/donate.php)**

## Need help or a custom version?

Rameez Scripts builds custom WhatsApp, Google Sheets and PHP software.

- WhatsApp: https://wa.me/923435347417
- Website: https://rameezscripts.com
- YouTube: https://www.youtube.com/@rameezimdad

WA AI Reply is an independent tool. It is not made by, or connected with, WhatsApp or Meta. Use it only to reply to people who message you.

_Built by Rameez Scripts._
