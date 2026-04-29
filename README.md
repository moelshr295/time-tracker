# Life Rings — Time Tracker

A mobile-ready personal productivity app with animated ring graphs
to track your Work, Study and Life balance every day.

---

## How to put it on your phone

### iPhone / iPad (iOS Safari)
1. Open the `index.html` file in Safari
   — or host the folder and open the URL in Safari
2. Tap the **Share** button (box with arrow at the bottom)
3. Scroll down and tap **"Add to Home Screen"**
4. Tap **Add** — the app icon appears on your home screen
5. Open it from your home screen — it runs fullscreen like a native app

### Android (Chrome)
1. Open the `index.html` in Chrome
   — or host the folder and open the URL in Chrome
2. Tap the **three-dot menu** (⋮) in the top right
3. Tap **"Add to Home Screen"** or **"Install app"**
4. Tap **Add** — the app appears in your app drawer

---

## Easiest way to get it on your phone

**Option A — USB / Files app:**
- Connect phone to computer via USB
- Copy the entire `time-tracker` folder to your phone
- On Android: open with Chrome, then install
- On iPhone: use a file server app (see below)

**Option B — Free local server (recommended):**
1. Install **"Serve"** on your computer:
   ```
   npx serve time-tracker
   ```
2. It will show a URL like `http://192.168.1.x:3000`
3. Connect your phone to the same Wi-Fi
4. Open that URL on your phone's browser
5. Add to Home Screen

**Option C — GitHub Pages (permanent, free hosting):**
1. Create a free account at github.com
2. Create a new repository
3. Upload all files from this folder
4. Go to Settings → Pages → Deploy from main branch
5. Your app will be live at `https://yourusername.github.io/yourrepo`
6. Open that URL on any phone and add to Home Screen

---

## Files in this folder

| File | Purpose |
|------|---------|
| `index.html` | Main app HTML |
| `app.js` | All app logic, data, state |
| `manifest.json` | PWA settings (name, icon, colors) |
| `sw.js` | Service worker (offline support) |
| `icon-192.png` | App icon (Android) |
| `icon-512.png` | App icon (splash screen) |

---

## Features

- 3 animated ring graphs: Work, Study, Life
- Daily goals with progress tracking
- Session logging with categories
- Weekly bar chart with daily breakdown
- Streak tracker across the week
- Motivational messages as rings fill
- Data saved locally on your phone (localStorage)
- Works offline after first load
- Resets each day automatically

---

## Customise your goals

Tap **+ Work / + Study / + Life** and adjust the duration slider.
Default goals: Work = 8h, Study = 4h, Life = 2h.

You can change these defaults in `app.js` at the top:
```js
goals: { work: 480, study: 240, life: 120 },  // values in minutes
```
