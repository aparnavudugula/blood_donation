# LifeLink AI — Professional Blood Donation & Emergency Network

A responsive React + Node/Express + MongoDB application prototype for coordinating blood requests, willing donors and registered facilities. The interface includes a teal/mint healthcare dashboard, donor and facility directories, blood-request workflow, notifications UI, an AI assistant, and responsive sign-in / registration screens connected to the authentication API.

> **Safety note:** This is a prototype, not a medical service. Dashboard counts, donor profiles, facilities and activity are illustrative/demo data unless independently verified. Never rely on the app to confirm real-time blood availability, compatibility, donor eligibility or inventory. Contact a registered hospital blood bank for urgent needs and clinical decisions.

## 1. Requirements
- Node.js 20 LTS or newer
- npm
- MongoDB local instance or MongoDB Atlas

## 2. Install
1. Extract the ZIP.
2. Open the `lifelink-ai` folder in VS Code (the folder containing the root `package.json`).
3. In PowerShell, run:

```powershell
npm install
```

4. Create `server/.env` by copying `server/.env.example`. Set `MONGO_URI` and a strong `JWT_SECRET` (required for registration and login token creation).
5. Optional: create `client/.env` from `client/.env.example`.

## 3. Start the full app
From the root `lifelink-ai` folder, run:

```powershell
npm run dev
```

Open the frontend URL printed by Vite. Usually it is `http://localhost:5173`. If 5173 is already occupied, Vite may choose `5174` or another available port. The backend API normally runs at `http://localhost:5000`.

Check backend health at `http://localhost:5000/api/health`.

## 4. If you see `EADDRINUSE` / port already in use
This means another process is already using the port. Stop the old LifeLink terminal with `Ctrl + C`. If you cannot find it, run these PowerShell commands:

```powershell
netstat -ano | findstr :5000
```

Look at the last column for the PID, then replace `12345` below with that PID:

```powershell
taskkill /PID 12345 /F
```

If Vite reports that port 5173 is in use, that is usually okay: use the alternative Local URL Vite prints. If it is an old LifeLink instance, stop that terminal with `Ctrl + C`.

You can also start the two parts separately in two PowerShell windows:

**Terminal 1 — backend**
```powershell
npm run dev:server
```

**Terminal 2 — frontend**
```powershell
npm run dev:client
```

Keep both terminals running while using the app.

## 5. Build the frontend
```powershell
npm run build
```

The production frontend files are generated in `client/dist`.

## 6. AI assistant configuration
The assistant has safe fallback platform-guidance responses when no OpenAI key is configured. To enable generated AI responses, add these values to `server/.env`:

```env
OPENAI_API_KEY=your_api_key
OPENAI_MODEL=gpt-4o-mini
```

Keep the key only in `server/.env`. Never put it in frontend code, `client/.env`, or a public Git repository. The assistant is not a medical professional and must not be used for medical decisions or confirmation of live blood stock.

## 7. Main features
- Responsive dashboard and mobile navigation
- Blood request form and API scaffold
- Donor directory with consent-aware UI
- Hospital and blood bank directory UI
- Notifications interface
- AI assistant page and floating chat widget
- JWT authentication API and connected sign-in / registration UI (requester and donor roles)
- MongoDB models and Express routes
- Socket.IO area-notification scaffold

## 8. Before production launch
Demo data must be replaced with verified, consent-based records. Complete donor OTP/identity verification, facility onboarding, secure contact sharing, real-time inventory partnerships, push notifications, access controls, rate limiting, audit logs, privacy review, monitoring and security testing before public launch. Map illustrations are not live maps or proof of stock.

## v5 visual and functionality updates

- Added bundled SVG artwork for the sign-in screen and dashboard hero. These illustrations are local assets under `client/public/images`, so they do not depend on third-party image hosting.
- Login and registration continue to use the MongoDB-backed API (`/api/auth/login` and `/api/auth/register`). Configure `server/.env` before using accounts.
- Blood request creation now sends the signed-in JWT to `POST /api/requests`; the API validates the 10-digit contact number and saves the requester ID. The request list reads saved records from `GET /api/requests` and refreshes after a new request is created.
- Donor sample cards can prefill a blood request. They do not contact sample people; live donor matching requires verified donor profiles, consent, and location data.
- Facility cards open a map search for directions. Facility names, hours, reported groups and donor cards in the demo dataset are illustrative and must be verified before real use.
- The built-in assistant works without an OpenAI key using safe platform guidance. An OpenAI key is optional for model-generated replies.
- Backend CORS permits local Vite development on ports 5173 and 5174 (plus 127.0.0.1 aliases).

### Important setup

1. Copy `server/.env.example` to `server/.env`.
2. Set a valid `MONGO_URI` and a long random `JWT_SECRET`.
3. Run `npm install`, then `npm run build`, then `npm run dev`.
4. Open the exact frontend URL printed by Vite.

This is still a prototype, not a production blood-service system. Donor eligibility, facility registration, blood inventory, compatibility and urgent care must be confirmed by registered hospital blood-bank staff. Sample donor/facility data is not real-time or verified operational data.


## MongoDB-free local authentication (V6)

Signup and login now work without MongoDB. User accounts are stored in `server/data/users.json` and passwords are hashed with bcrypt. The file is created automatically on the first successful registration. Keep this file private and back it up if you need to retain local demo accounts. This JSON-file mode is intended for local demos/single-server use, not production or multi-instance deployments.

Blood-request persistence and database-backed donor/facility features still use MongoDB in this version. Do not treat sample donor/facility data as live availability.
