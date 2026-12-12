# What to upload — 12 Dec 2026

Everything in this folder goes to GitHub. **11 files.** Either drag them all in, or upload
`Claims_Desk_GitHub_Upload.zip` if your host takes a zip.

| File | Changed? | What it is |
|---|---|---|
| **index.html** | **YES — all ten phases** | the whole tool, 580 KB, empty of client data |
| **sw.js** | **YES — cache bumped to v3** | makes the old version expire |
| manifest.json | no | app name, colours, icons |
| firebase-messaging-sw.js | no | receives notifications when the tool is shut |
| icon-192 · icon-512 · icon-maskable-512 | no | app icons |
| apple-touch-icon · favicon-32 | no | iPhone and browser-tab icons |
| claimdesk-mark · claimdesk-lockup | no | your logo |

**Upload all 11 anyway.** Uploading only `index.html` would leave the old `sw.js` in place, and the old
service worker would keep serving the old page from its cache.

---

## Three things that were wrong, now fixed

**1 · The zip was stale.** It held the **10 Dec** build — 460 KB, before all ten phases. If you had
uploaded the zip you would have shipped the old tool and nothing would have looked wrong. Rebuilt from
the current files: **638 KB**.

**2 · The cache was never bumped.** `sw.js` still said `claims-desk-v2` and the page still asked for
`?v=2`. A service worker serves from its cache until the cache *name* changes — so anyone who had
already opened the tool would have kept the old version no matter how many times you uploaded. Both
are now **v3**.

**3 · The Cloudflare worker was sending reminders on the wrong deadlines.** See below.

---

## The Cloudflare worker — `cloudflare/claims-desk-auth-worker.js` MUST be re-deployed

This is the piece that sends reminders **while the tool is closed**. It had its own copy of the rules,
and they had drifted:

| | It said | It now says |
|---|---|---|
| Submission deadline | **25 days** | **15 days** |
| Collection deadline | *(absent)* | **7 days** |
| Query reply | *(absent)* | **7 days** |
| Escalation | 15 → 30 → 45 → 70 days, guessed from the claim's age | reads the claim's own **stage and deadline** |

So a reminder arriving on your phone quoted a submission deadline **10 days later** than the card did.
Same claim, two different answers.

The escalation block was rebuilt too. It used to guess the stage from how old the rejection was —
*45 days means grievance, 70 means Ombudsman*. That ladder is gone. It now reads the stage the tool
set, names the actual next action, and warns at a 3rd extension. A claim in dispute with **no clock
running** now gets its own reminder, which it never did before.

**`claims-desk-reset-worker.js` is unchanged** — nothing in it depends on the rules.

### To deploy it

1. Cloudflare dashboard → **Workers & Pages** → your auth worker
2. **Edit code**
3. Select all, delete, paste the whole of `cloudflare/claims-desk-auth-worker.js`
4. **Deploy**

Your environment variables and the cron schedule are untouched — you do not re-enter anything.

---

## The order to do it in

1. Upload the 11 files here to GitHub.
2. Re-deploy the Cloudflare worker.
3. On your own machine: uninstall the Claims Desk app, open the site, **Ctrl + Shift + R**, install again.
4. Tell the staff to hard-refresh once (**Ctrl + Shift + R**). After that the v3 cache takes over on its own.

Step 3 is the one that clears the old icon. Steps 1 and 2 are independent — neither breaks if the
other is late.
