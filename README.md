# Lineup Board: standalone web app

Your softball lineup board as an installable web app. It opens full screen from a Home Screen icon and keeps working offline.

## What's in the folder

| File | What it does |
|---|---|
| `index.html` | The whole app. It starts with your Spitballers and Alcabolics data as of Dec 3. |
| `manifest.json` | App name, icon, colors and full-screen launch. |
| `sw.js` | Service worker. It saves the app on the device so it loads instantly and works with no signal. |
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

## 3. Your data

- Everything saves automatically **on that device**. This version does not sync with your Claude account or between devices.
- To move teams to another device: **Lineup** tab, then **Backup**, then **Save backup file**. Send the file to the other device (AirDrop, text, email), open the app there and tap **Restore from backup**. Undo reverses a restore.
- Deleting the Home Screen app or clearing Safari website data erases what's saved on that device, so save a backup now and then.

## Updating the app later

Replace `index.html` on your host and change `VERSION` at the top of `sw.js` (e.g. `lineup-board-v2`). Devices pick up the new copy the next time they open it online.
