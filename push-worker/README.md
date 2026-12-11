# Rest-over push server

A tiny Cloudflare Worker that sends the "Rest over" notification at the exact end of a rest,
so it reaches the phone even when it is locked or the app is in the background.

- `worker.js`: the server (Web Push with VAPID + aes128gcm, no libraries). One Durable Object per phone
  holds the single pending notification and an alarm for its time. Nothing else is stored.
- `wrangler.toml`: Cloudflare config (free plan: SQLite Durable Objects).
- Deploy: GitHub Actions, workflow "Deploy push server" (`.github/workflows/push-worker.yml`).
  It needs the repository secrets `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`.
  No other secret: the VAPID keys are created by the server on first use.

The app finds the server through `PN_DEF` in `index.html` (or `localStorage["aub.pushurl"]` for testing).
