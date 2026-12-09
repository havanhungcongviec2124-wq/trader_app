# TradePilot Dashboard

The React dashboard displays live snapshots from the read-only MT5 Expert
Advisor. It does not collect MT5 passwords or place, edit, or close orders.

## Run on macOS

Start the FastAPI bridge and the `TradePilotReadOnly.mq5` Expert Advisor using
the steps in [`backend/README.md`](../backend/README.md). Then start Vite:

```zsh
npm run dev
```

In the dashboard, choose the active MT5 mode, enter the local API URL, and
provide the `MT5_API_TOKEN`. The EA uses the separate `MT5_PUSH_TOKEN`.
Snapshots older than 12 seconds and Demo/Real mode mismatches are rejected.

The MT5 desktop terminal must remain signed in and the EA attached. See
[`backend/README.md`](../backend/README.md) for setup and security details.

## Install on Windows

Open the HTTPS dashboard in Microsoft Edge or Google Chrome on Windows and
select **Cài ứng dụng**. If the browser does not show its install prompt, use
the browser menu: **Apps → Install this site as an app** in Edge, or **Save and
share → Install page as app** in Chrome. This installs the PWA; it does not
download a separate `.exe`. The API token is kept in page memory, so reconnect
to the Mac bridge after restarting the installed app.

## Deploy the iPhone-friendly web frontend

In Cloudflare Workers Builds, use `app` as the project root, `npm run build`
as the build command, and `npx wrangler deploy` as the deploy command. The
[`wrangler.jsonc`](./wrangler.jsonc) config serves Vite's `dist/` output.
Deploy only this static frontend; keep the FastAPI bridge on the Mac and access
it from Safari through a private HTTPS VPN such as Tailscale. Configure the
backend CORS origin to the exact deployed HTTPS site URL.
