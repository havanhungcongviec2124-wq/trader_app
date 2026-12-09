# TradePilot Dashboard

The React dashboard displays live snapshots from the read-only MT5 Expert
Advisor. It does not collect MT5 passwords or place, edit, or close orders.

## Run on macOS

Start the FastAPI bridge and the `TradePilotReadOnly.mq5` Expert Advisor using
the steps in [`backend/README.md`](../backend/README.md). Then start Vite:

```zsh
npm install
npm run dev
```

In the dashboard, choose the active MT5 mode, enter the local API URL, and
provide the `MT5_API_TOKEN`. The EA uses the separate `MT5_PUSH_TOKEN`.
Snapshots older than 12 seconds and Demo/Real mode mismatches are rejected.

The MT5 desktop terminal must remain signed in and the EA attached. See
[`backend/README.md`](../backend/README.md) for setup and security details.
