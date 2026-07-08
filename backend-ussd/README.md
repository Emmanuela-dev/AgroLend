# AgroLend USSD Backend

A Node.js/Express server that powers USSD loan applications via **Africa's Talking**.

---

## Quick start

```bash
cd backend-ussd
npm install

# Copy and fill in your credentials
copy .env.example .env

# Development (auto-restarts on file changes)
npm run dev

# Production
npm start
```

---

## Environment variables

| Variable | Description |
|---|---|
| `AT_API_KEY` | Your Africa's Talking API key |
| `AT_USERNAME` | Your AT app username. Use **`sandbox`** for testing |
| `PORT` | HTTP port (default 3000) |

---

## USSD setup in Africa's Talking dashboard

1. Log in at [africastalking.com](https://africastalking.com).
2. Go to **USSD → Create Channel** and buy/request a short code (e.g. `*384*xxxx#`).
3. Set the **Callback URL** to:
   ```
   https://your-domain.com/ussd
   ```
   For local development use [ngrok](https://ngrok.com):
   ```bash
   ngrok http 3000
   # Copy the https URL → use https://xxxx.ngrok.io/ussd
   ```
4. Save and test by dialling the code in the AT **Simulator** tab.

---

## USSD flow

```
*384*xxxx#
│
└─ Main Menu
     1. Apply for Loan ─── Amount → Purpose → Farm size
     │                     → Experience → Income → Period
     │                     → AI Score + Terms → Confirm
     │                     → SMS confirmation sent ✅
     │
     2. Check Loan Status  (returns active loan info)
     3. Make a Payment     (shows M-Pesa paybill details)
     0. Exit
```

The entire application takes **under 2 minutes** — no guarantors, no document uploads over USSD, and an instant AI-driven decision.

---

## SMS commands (optional)

Farmers can text the following keywords to your shortcode:

| Keyword | Response |
|---|---|
| `STATUS` | Active loan status |
| `BALANCE` | Remaining balance |
| `HELP` | Usage instructions |

Register `POST /sms/incoming` as your SMS callback in the AT dashboard.

---

## Project structure

```
backend-ussd/
├── src/
│   ├── index.js                  ← Express app entry point
│   ├── routes/
│   │   ├── ussd.js               ← USSD session handler
│   │   └── sms.js                ← Incoming SMS handler
│   └── services/
│       ├── africastalking.js     ← AT SDK wrapper
│       ├── loanScoring.js        ← AI scoring algorithm
│       └── sessionStore.js       ← In-memory session state
├── .env.example
└── package.json
```

---

## Deploying to production

Any Node.js host works. Popular free-tier options:

- **Railway** — `railway up` from the backend-ussd folder
- **Render** — connect your repo, set build command `npm install`, start `node src/index.js`
- **Heroku** — add a `Procfile` with `web: node src/index.js`

Make sure to set `AT_API_KEY` and `AT_USERNAME` as environment variables on the platform (not sandbox).
