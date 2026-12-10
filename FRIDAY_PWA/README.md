# FRIDAY — Android-friendly PWA prototype

This is a downloadable starter project for a personal assistant inspired by the *idea* of FRIDAY. It is not a replica of the fictional system.

## Included in this first build

- Dark futuristic interface with a voice-reactive assistant button.
- Browser speech recognition (where supported) and spoken replies.
- Local fallback conversation logic.
- Local notes stored in this browser using `localStorage`.
- Reminders checked while the app is open; browser notifications are attempted if permission is granted.
- PWA manifest and service worker for installation and basic offline app-shell caching.

## Important limitations

1. **The AI brain is currently a local demo**, not a connected large language model. Open-ended answers require an online AI backend.
2. Voice input depends on browser/device support and may use the browser's online speech service. The female voice is selected from available system voices when a suitable one exists; otherwise the browser's default English voice is used.
3. Browser reminders are checked while the app is open. A PWA service worker cannot guarantee exact background alarms on every Android device. For reliable scheduled notifications, a native Android layer or push-notification backend is needed.
4. This prototype does not control other apps, listen continuously, or monitor the phone.
5. Do not store passwords, financial details, private medical details, or other sensitive information in local notes.

## Run locally

PWAs require HTTPS or localhost (opening `index.html` directly will not enable service workers).

### Option A — VS Code / Node.js

1. Install Node.js.
2. Open this folder in VS Code.
3. In the terminal run:

   ```bash
   npx serve .
   ```

4. Open the localhost URL shown by the command.

### Option B — Python

From this folder run:

```bash
python -m http.server 8000
```

Then open `http://localhost:8000`.

## Install on Android

1. Host the folder on an HTTPS site (for example, a static hosting provider).
2. Open its URL in Chrome on Android.
3. Open Chrome's menu and choose **Install app** or **Add to Home screen** (wording varies).
4. Allow microphone access when you use voice input. Allow notifications if you want reminder notifications while the app is open.

## Next development stage: hybrid AI

The UI is prepared for a future `/api/chat` backend. Add a server-side AI integration in a later stage and keep its API key on the server in an environment variable. **Never put a private API key in `app.js`, HTML, or any file shipped to the browser.**

Recommended next upgrades:
- Secure server-side AI endpoint and user authentication.
- Opt-in memory controls (view, edit, export, delete).
- Push notifications for scheduled check-ins.
- More robust speech handling and user-selectable voice.
- Native Android wrapper for deeper, permission-based device integrations.
