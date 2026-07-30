# MERN Auth Assessment — Access + Refresh Tokens

Full-stack **MERN** authentication app for the internship technical assessment.

- **Sign up / Log in / Log out**
- **Short-lived access JWT** (memory + `Authorization: Bearer`)
- **Long-lived refresh JWT** (httpOnly cookie, rotated, hashed in MongoDB)
- **Protected dummy dashboard**
- Docs for architecture, deployment, AI usage, and Shotkut QA/SEO audit

---

## Live links

| Item | URL |
|------|-----|
| **Frontend (Vercel)** | _deploy next — see below_ |
| **Backend (Render)** | _deploy next — see below_ |
| **GitHub** | https://github.com/Nirmal1626/mern-auth-assessment |

---

## Tech stack

| Layer | Choice | Why |
|-------|--------|-----|
| Frontend | React (Vite) + React Router | Fast SPA, clear auth UX |
| Backend | Node.js + Express | Simple REST API, cookie support |
| Database | MongoDB (Atlas free tier for prod) | Flexible user docs, easy MERN fit |
| Auth | `jsonwebtoken` + `bcryptjs` | Industry-standard JWT + password hashing |
| Deploy FE | Vercel | Ideal for static/Vite apps |
| Deploy BE | Render | Easy Node web services + env vars |
| DB cloud | MongoDB Atlas | Free tier, managed, TLS |

---

## Project structure

```
mern-auth-assessment/
├── backend/
│   ├── src/
│   │   ├── config/db.js
│   │   ├── controllers/authController.js
│   │   ├── middleware/auth.js, validate.js
│   │   ├── models/User.js
│   │   ├── routes/authRoutes.js
│   │   ├── utils/tokens.js
│   │   ├── app.js
│   │   └── server.js
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── api/client.js          # Axios + silent refresh
│   │   ├── context/AuthContext.jsx
│   │   ├── components/
│   │   ├── pages/
│   │   └── App.jsx
│   ├── .env.example
│   └── package.json
├── ARCHITECTURE.md
├── BUG_SEO_REPORT.md
├── AI_USAGE.md
└── README.md
```

---

## Local setup

### Prerequisites

- Node.js 18+
- MongoDB locally **or** a MongoDB Atlas connection string

### 1. Backend

```bash
cd backend
cp .env.example .env
# edit MONGODB_URI and JWT secrets
npm install
npm run dev
```

API: `http://localhost:5000`

### 2. Frontend

```bash
cd frontend
cp .env.example .env
# VITE_API_URL=http://localhost:5000
npm install
npm run dev
```

App: `http://localhost:5173`

### Test flow

1. Open signup → create account  
2. Land on `/dashboard` (protected)  
3. Refresh the page → session restores via refresh cookie  
4. Log out → cookie cleared, refresh hash revoked  

---

## Auth API

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/api/auth/signup` | — | Create user, set refresh cookie, return access token |
| POST | `/api/auth/login` | — | Login |
| POST | `/api/auth/refresh` | cookie | Rotate refresh, issue new access token |
| POST | `/api/auth/logout` | cookie | Clear cookie + revoke refresh hash |
| GET | `/api/auth/me` | Bearer | Current user |
| GET | `/api/auth/dashboard` | Bearer | Dummy protected data |

---

## Token design (summary)

1. **Access token** (~15m): signed JWT in **memory** only (not `localStorage`), sent as `Bearer` header.  
2. **Refresh token** (~7d): JWT in **httpOnly** cookie (`path=/api/auth`), **hashed** in MongoDB.  
3. On access expiry, Axios interceptor calls `/refresh` once, retries the request.  
4. Refresh tokens are **rotated** each use; hash mismatch revokes the session (reuse detection).

Full write-up: [`ARCHITECTURE.md`](./ARCHITECTURE.md)

---

## Deployment checklist

### MongoDB Atlas

1. Create free cluster  
2. Network Access → allow `0.0.0.0/0` (or Render IPs)  
3. Database user + connection string  

### Backend (Render)

1. New **Web Service** from this repo, root `backend`  
2. Build: `npm install` · Start: `npm start`  
3. Env: `MONGODB_URI`, `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, `CLIENT_URL` (Vercel URL), `NODE_ENV=production`, `COOKIE_SECURE=true`  

### Frontend (Vercel)

1. Import repo, root `frontend`  
2. Framework: Vite  
3. Env: `VITE_API_URL=https://your-api.onrender.com`  

---

## Deliverables map

| Requirement | File / location |
|-------------|-----------------|
| GitHub repo | this repository |
| Live app | Vercel + Render links above |
| Architecture & deploy summary | `ARCHITECTURE.md` |
| AI tools used | `AI_USAGE.md` |
| Prompt transcript | Google Doc (you paste chat logs) |
| Bug & SEO report | `BUG_SEO_REPORT.md` |

---

## Author

**Nirmal Kumar** · [@Nirmal1626](https://github.com/Nirmal1626)

MIT — educational / assessment use.
