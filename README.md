# Lineup Board: standalone web app

Your softball lineup board as an installable web app. It opens full screen from a Home Screen icon and keeps working offline.

## What's in the folder

| File | What it does |
|---|---|
| `index.html` | The whole app. It starts with your Spitballers and Alcabolics data as of Dec 3. |
| `manifest.json` | App name, icon, colors and full-screen launch. |
| `sw.js` | Service worker. It saves the app on the device so it loads instantly and works with no signal. |
| `netlify/functions/api.mjs` | The team database API (Netlify Function + Netlify Blobs). |
| `package.json` | Tells Netlify to install `@netlify/blobs` for the function. |
| `icons/` | Home Screen icons: 192, 512, maskable 512, and the 180 px Apple icon. |

## 1. Put it online (free, about 2 minutes)

Installing and offline mode need the app served over **https**. Opening `index.html` straight from Files won't install it. Any static host works:

- **Netlify Drop** (easiest): go to app.netlify.com/drop on a computer and drag this whole folder onto the page. You get a link like `https://something.netlify.app`.
- **GitHub Pages** or **Cloudflare Pages** also work: upload the folder contents as-is.

Keep all the files together, in the same folder structure.

## 2. Install it

- **iPhone / iPad:** open your link in **Safari**, tap **Share**, then **Add to Home Screen**, then **Add**.
- **Android:** open the link in Chrome, then tap **Install app** (or ⋮, then **Add to Home screen**).
- **Mac / PC:** in Chrome or Edge, click the install icon in the address bar.

Open it once while online. After that it works offline, at the field included.

## 3. Your data (shared team database)

- Lineups, games, stats and notes save to a shared database on your Netlify site (Netlify Blobs, through the function in `netlify/functions/api.mjs`). Everyone who opens the app sees the same data, and changes appear on other devices within about 10 seconds.
- The status at the top reads **✓ Synced** when everything is saved online.
- **Offline at the field:** the app keeps working and saves on the device ("Offline · saved here"), then syncs on its own when the connection comes back.
- **Two people editing the same team at the same moment:** the most recent save wins for that team. Have one person keep score during a game.
- **Optional lock:** in Netlify, go to Project configuration → Environment variables and add `TEAM_CODE` with any passcode, then redeploy. The app asks for the code once on each device. Without it, anyone who has the link can view and edit.
- **Backup** (bottom of the Lineup tab) still saves an extra copy to a file, and **Restore** loads one back. A restore syncs to everyone.

## Updating the app later

Replace `index.html` on your host and change `VERSION` at the top of `sw.js` (e.g. `lineup-board-v2`). Devices pick up the new copy the next time they open it online.
