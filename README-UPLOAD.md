# What to upload — 15 Dec 2026

## Do NOT drag the zip into GitHub

GitHub's web uploader does **not** extract archives. Drop `Claims_Desk_GitHub_Upload.zip` in and you
get a zip file sitting in your repo and a site that doesn't work. The zip is only for moving the
files to another machine, or for a host that does extract.

**On GitHub, upload loose files.**

---

## If the repo already has the icons — upload THREE files

Only three files have changed. Everything else is byte-for-byte what you uploaded on 8 December.

| File | Why |
|---|---|
| **index.html** | the tool itself — every change since 8 Dec |
| **sw.js** | cache bumped **v3 → v4**, so browsers drop the old copy |
| **firebase-messaging-sw.js** | notification icon was pointing at `favicon.ico`, a file that has never existed here, so every reminder showed blank; the hardcoded `/Claim-Desk/` path is gone too |

Unchanged, leave them alone: `manifest.json`, `icon-192`, `icon-512`, `icon-maskable-512`,
`apple-touch-icon`, `favicon-32`, `claimdesk-mark`, `claimdesk-lockup`.

Open your repo and look at the file list. If those eight are already there, upload only the three
above. Three small files is also far less likely to trip the uploader than twelve at once.

**`sw.js` is not optional.** A service worker keeps serving its cached copy until the cache *name*
changes. Upload `index.html` alone and your staff keep seeing the old tool no matter how many times
you deploy.

---

## If the repo is empty, upload all twelve — in batches

The uploader gets flaky with several files at once, which is what "Something went really wrong, and
we can't process that file" usually means. It is almost never the file.

Upload in three goes, committing each time:

1. `index.html` — on its own, it's the biggest at 688 KB
2. `sw.js`, `firebase-messaging-sw.js`, `manifest.json`, `README-UPLOAD.md`
3. the seven PNGs

---

## If it still fails

- **Refresh the page first.** The uploader holds a session that expires; a stale one fails on
  everything you drag into it.
- **One file at a time.** Slower, but it always works.
- **Use "Add file → Create new file"** for the text ones: type the filename, paste the contents,
  commit. This path doesn't use the uploader at all. Works for `sw.js`, `firebase-messaging-sw.js`
  and `manifest.json`. Not practical for `index.html` at 688 KB, and no use for the PNGs.
- **Try a different browser.** The uploader is known to behave differently in each.

Your files are not the problem. I verified all twelve: every PNG passes a CRC check on every chunk
and ends properly, nothing is zero bytes, and no filename has anything but plain characters.

---

## After uploading

1. Re-deploy the Cloudflare worker from `cloudflare/claims-desk-auth-worker.js`, and change the cron
   to `0 * * * *`. Reminders have never fired once.
2. On your own machine: uninstall the Claims Desk app, open the site, **Ctrl + Shift + R**, install
   again. That's what clears the old icon.
3. **Don't tell the staff to refresh yet** — send me the backup first (Settings → Backup), so the
   tracker import keeps the work already in the tool.

---

## Checking it actually went live

Open the site and press **Ctrl + Shift + R**. The landing screen should be the **Desk**, showing the
last five days and the next five. If you still land on the old board, the service worker is still
serving its cache — check that `sw.js` really did upload and says `claims-desk-v4`.
