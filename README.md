# Presale React App — KYC-gated routing

This app demonstrates a minimal client‑side KYC gate for a React + Vite project that uses your KYC API at:
- http://leonard.mothsoft.com:8888

The app provides:
- A public start page that creates a verification session and redirects users to a hosted KYC flow
- A return page that polls your status endpoint until the session is verified
- A gated app area that is only accessible after KYC is verified

If your production site is served over HTTPS, your KYC API must also be accessible over HTTPS (or proxied) to avoid mixed‑content blocking by the browser.

---

## Quick start (local dev)

Prerequisites:
- Node.js 18+ and npm

Commands:
- Install dependencies:
    npm install
- Start the dev server (default: http://localhost:5173):
    npm run dev
- Open the KYC start page:
    http://localhost:5173/kyc/start

By default, the client will call the KYC API at:
- http://leonard.mothsoft.com:8888

You can override this via environment variables (see “Configuration” below).

---

## Whitelist these return URLs on your KYC server

Add these as allowed return URLs on your KYC backend (the app will send one in `return_url` when creating a session):

- Production:
  - https://solslot.com/kyc/return

- Local (Vite):
  - http://localhost:5173/kyc/return

- Local (CRA):
  - http://localhost:3000/kyc/return

Note for production:
- If your site is HTTPS, your API must be accessible via HTTPS (directly or via a reverse proxy) to avoid mixed content.

---

## Configuration

The minimal KYC API client supports both Vite and CRA style environment variables.

- Preferred (Vite):
  - VITE_KYC_API_BASE
    - Example: https://api.yourdomain.com or http://leonard.mothsoft.com:8888

- CRA compatibility (if you port this to CRA):
  - REACT_APP_KYC_API_BASE

If not provided, the app defaults to:
- http://leonard.mothsoft.com:8888

Example .env.local (no proxy; direct API calls):
    VITE_KYC_API_BASE=https://api.yourdomain.com

### Optional local proxy (to avoid CORS/mixed content in dev)

The dev server is preconfigured to optionally proxy calls during local development. To enable:

- Create `.env.local` in the project root with:
    VITE_USE_KYC_PROXY=true
    VITE_KYC_API_PROXY_TARGET=http://leonard.mothsoft.com:8888
    VITE_KYC_API_BASE=/kyc-api

- Restart `npm run dev`.

With the above, the client sends requests to `/kyc-api/...`, and Vite proxies them to the target server.

---

## How it works

The app uses three routes (React Router v6):

- /kyc/start
  - Public page with a “Start verification” button.
  - Calls POST /create-verification-session with a return_url.
  - Stores the returned `session_id` in localStorage.
  - Redirects the browser to the hosted KYC page (from your API response).

- /kyc/return
  - The callback page your hosted KYC flow redirects to after the user advances.
  - Finds the `session_id` from the querystring (if present) or localStorage.
  - Polls GET /check-verification-session/{session_id} until:
    - "verified": sets `localStorage.kycVerified = "true"` and navigates to /app
    - "requires_input": shows a message and a link to return to /kyc/start
    - "processing": continues polling until timeout, then shows a retry message

- /app
  - The gated area that is only visible if `kycVerified === "true"` in localStorage.

A client‑side gate component (`KycGate`) checks the `kycVerified` flag and:
- Allows `/kyc/return` to render even if not verified (so polling can run)
- Redirects all other protected routes to `/kyc/start` until verified

---

## API contract (expected)

POST /create-verification-session
- Request JSON:
    { "return_url": "https://your-app.com/kyc/return" }
- Response JSON (minimum):
    {
      "session_id": "abc123",
      // at least one of the following URL fields should be present
      "url": "https://hosted-kyc...",
      "verification_url": "https://hosted-kyc...",
      "redirect_url": "https://hosted-kyc..."
    }
- Behavior:
  - The app will store `session_id` in localStorage and redirect to the provided URL.

GET /check-verification-session/{session_id}
- Response JSON:
    { "status": "verified" | "requires_input" | "processing" }

Notes:
- If your backend only returns `session_id`, please also include a hosted verification URL (in `url`, `verification_url`, or `redirect_url`) so the client knows where to send the user.

---

## Important files

- src/api/kyc.ts
  - Minimal API client for `createVerificationSession` and `checkVerificationStatus`
  - Uses `VITE_KYC_API_BASE` (Vite) or `REACT_APP_KYC_API_BASE` (CRA) if set

- src/pages/KycStart.tsx
  - Public start page to create sessions and redirect to the hosted KYC flow

- src/pages/KycReturn.tsx
  - Callback page that polls status until verified

- src/pages/AppHome.tsx
  - Example gated content; includes a “Reset KYC” dev button

- src/components/KycGate.tsx
  - Simple client‑side guard that checks `localStorage.kycVerified`

- src/App.tsx
  - Router wiring for `/kyc/start`, `/kyc/return`, and `/app`

- vite.config.ts
  - Optional dev proxy based on `.env.local` values
  - Use this to avoid CORS/mixed content during local dev

---

## Running the flow

1) Start from `/kyc/start`
- Click “Start verification”

2) The app calls:
- POST {API_BASE}/create-verification-session
- Body:
    { "return_url": "<your whitelisted /kyc/return URL>" }

3) The app stores `session_id` and redirects to the hosted KYC page you provide.

4) After the hosted flow, you redirect back to `/kyc/return`
- The return page:
  - Reads `session_id` from the URL (if present) or localStorage
  - Polls GET {API_BASE}/check-verification-session/{session_id}

5) On status:
- {"status":"verified"} → sets `kycVerified=true`, routes to `/app`
- {"status":"processing"} → continues polling until timeout
- {"status":"requires_input"} → shows message with link back to `/kyc/start`

---

## Production deployment

- Build:
    npm run build
  - Output goes to `dist/`

- Serve `dist/` on your hosting/CDN.
  - Since this app uses React Router with `BrowserRouter`, configure a catch‑all rewrite to `index.html` so deep links (e.g., `/kyc/return`, `/app`) work.

Examples:
- Nginx (simplified):
    location / {
      try_files $uri /index.html;
    }

- Netlify:
  - Add a `_redirects` file with:
      /*   /index.html   200

- Set `VITE_KYC_API_BASE` to a HTTPS API origin reachable from your domain to avoid mixed content.

---

## Security and hardening

- HTTPS everywhere:
  - If your production site uses HTTPS, ensure the API is accessible via HTTPS (or behind a reverse proxy) to avoid mixed content and protect PII.

- CORS:
  - Configure your API to allow CORS from your app’s origin(s) for the endpoints used here.

- Do not trust client‑side flags:
  - This example uses `localStorage.kycVerified` as a simple client‑side gate.
  - If you have a backend, enforce KYC on the server side before serving protected data.

- Session handling:
  - Consider expiring or invalidating session ids on your backend once completed.
  - If you append `?session_id=...` to the return URL, the return page will detect and persist it.

- Polling behavior:
  - `POLL_MS` (default 2500 ms) and `POLL_TIMEOUT_MS` (default 2 minutes) can be tuned in `src/pages/KycReturn.tsx`.

---

## Troubleshooting

- Mixed content error in the browser console:
  - Your page is HTTPS but the API is HTTP. Use HTTPS for the API or a reverse proxy.

- CORS error in the console:
  - Allow the app’s origin in API CORS settings.
  - For local dev, you can use the Vite proxy (see “Optional local proxy”).

- “No verification URL returned” on start:
  - Ensure your `POST /create-verification-session` response includes a hosted KYC URL in one of:
    - `url`, `verification_url`, or `redirect_url`.

- “Missing session_id” on return:
  - Ensure `session_id` is stored before redirect and/or appended to the return URL by your backend.
  - You can manually clear localStorage and retry from `/kyc/start`.

- Polling never resolves:
  - Verify the session id exists on your backend and that `GET /check-verification-session/{id}` returns a valid JSON `{ "status": "..." }`.

---

## Customization tips

- Route paths:
  - Replace `/app` with your real protected route (e.g., `/dashboard`), and set the `return_url` to that path if desired.
  - Update the router in `src/App.tsx` accordingly.

- Storage keys:
  - If you prefer not to use localStorage, wire this to your state management or use cookies (and enable `credentials: 'include'` on fetch).

- UI:
  - Replace inline styles with your design system/components.

---

## TL;DR

- Whitelist:
  - https://solslot.com/kyc/return (+ localhost variants)
- Start:
  - `/kyc/start` calls `POST /create-verification-session` with `return_url`
  - Stores `session_id` and redirects to the hosted KYC URL you return
- Return:
  - `/kyc/return` polls `GET /check-verification-session/{session_id}`
  - When `verified`, sets `localStorage.kycVerified = "true"` and routes to `/app`
- Gate:
  - `KycGate` blocks protected routes until verified
