# Architecture & Deployment Summary

## 1. High-level architecture

```
┌──────────────────┐     HTTPS + cookies      ┌──────────────────┐
│  React (Vite)    │ ───────────────────────► │  Express API     │
│  Vercel          │ ◄─────────────────────── │  Render          │
│                  │   JSON + Set-Cookie      │                  │
│  memory: access  │                          │  JWT verify      │
│  cookie: refresh │                          │  bcrypt passwords│
└──────────────────┘                          └────────┬─────────┘
                                                       │
                                                       ▼
                                              ┌──────────────────┐
                                              │  MongoDB Atlas   │
                                              │  users collection│
                                              └──────────────────┘
```

### Folders

- **`frontend/`** — SPA: signup, login, protected dashboard, auth context, Axios client with silent refresh  
- **`backend/`** — REST API: auth routes, middleware, User model, token utilities  

---

## 2. Two-token authentication design

### Access token (short-lived)

| Property | Choice |
|----------|--------|
| Format | JWT (`HS256`) |
| Lifetime | **15 minutes** (`ACCESS_TOKEN_EXPIRES`) |
| Payload | `sub` (user id), `email`, `name` |
| Storage (client) | **In-memory only** (JS variable via Axios helper) |
| Transport | `Authorization: Bearer <token>` |
| Why not localStorage? | Reduces XSS impact — token is gone on full page reload until refresh |

### Refresh token (long-lived)

| Property | Choice |
|----------|--------|
| Format | JWT with unique `jti` |
| Lifetime | **7 days** |
| Storage (client) | **httpOnly cookie** (`refreshToken`) |
| Cookie flags | `httpOnly`, `Secure` in prod, `SameSite=None` when Secure (cross-site FE/BE), `path=/api/auth` |
| Storage (server) | **bcrypt hash** of the refresh token on the User document |
| Rotation | New refresh token issued on every `/refresh` call |
| Revocation | Logout or reuse detection clears `refreshTokenHash` |

### Token exchange flow

1. **Signup / Login**  
   - Server validates body → creates/finds user → verifies password  
   - Issues access JWT + refresh JWT  
   - Sets refresh cookie  
   - Stores hash of refresh token on user  
   - Returns `{ accessToken, user }` in JSON  

2. **Authenticated API call**  
   - Client attaches access token as Bearer  
   - `requireAuth` middleware verifies JWT and loads user  

3. **Access token expired**  
   - API returns `401` with `code: ACCESS_TOKEN_EXPIRED`  
   - Axios interceptor calls `POST /api/auth/refresh` (cookie sent automatically with `withCredentials: true`)  
   - Server verifies cookie JWT, compares to stored hash, **rotates** refresh token, returns new access token  
   - Original request is retried  

4. **Logout**  
   - Server clears cookie and nulls `refreshTokenHash`  

5. **Page reload**  
   - Access token is gone from memory  
   - `AuthProvider` bootstraps with `/refresh` to restore session  

### Why this design?

- Matches common **SPA + API** security practice  
- Refresh token not readable by JS (httpOnly)  
- Access token short life limits damage if leaked  
- Server-side hash enables **logout everywhere / revoke** and basic **reuse detection**  
- Rotation reduces window if a refresh token is stolen  

---

## 3. Backend modules

| Module | Responsibility |
|--------|----------------|
| `models/User.js` | name, email, hashed password, refreshTokenHash |
| `utils/tokens.js` | sign/verify JWTs, cookie options, hash helpers |
| `middleware/auth.js` | Bearer access-token guard |
| `middleware/validate.js` | express-validator error formatter |
| `controllers/authController.js` | signup, login, refresh, logout, me, dashboard |
| `routes/authRoutes.js` | route wiring |
| `app.js` | CORS (credentials + CLIENT_URL), helmet, cookies, routes |

Security extras:

- Passwords hashed with **bcrypt** (cost 12)  
- Helmet headers  
- Input validation on signup/login  
- Generic error messages on bad credentials (no email enumeration on login message)  
- CORS locked to `CLIENT_URL` (not `*`) when using cookies  

---

## 4. Frontend modules

| Module | Responsibility |
|--------|----------------|
| `api/client.js` | Axios instance, token memory, refresh interceptor |
| `context/AuthContext.jsx` | user state, signup/login/logout, session bootstrap |
| `ProtectedRoute.jsx` | redirects unauthenticated users to `/login` |
| Pages | Home, Signup, Login, Dashboard |

---

## 5. Deployment platforms (and why)

### Database — **MongoDB on Railway**

- Managed MongoDB plugin on the same Railway project  
- Private networking (`mongodb.railway.internal`) for the API  
- Connection string injected as `MONGODB_URI`  

### Backend — **Railway** (Web Service)

- Docker/Nixpacks Node deploy for Express  
- Env vars UI for JWT secrets + `CLIENT_URL`  
- Public HTTPS domain for the SPA  
- Easy Mongo + API colocation  

### Frontend — **Vercel**

- Excellent Vite/React static hosting  
- Fast global CDN  
- Simple env for `VITE_API_URL`  
- Custom domain optional  

### Cross-origin cookies

Because FE (Vercel) and BE (Railway) are different sites:

- Backend: `credentials: true` CORS + `CLIENT_URL` exact origin  
- Cookie: `SameSite=None; Secure` in production  
- Frontend: Axios `withCredentials: true`  

---

## 6. Environment variables

### Backend

```
PORT
NODE_ENV
MONGODB_URI
JWT_ACCESS_SECRET
JWT_REFRESH_SECRET
ACCESS_TOKEN_EXPIRES=15m
REFRESH_TOKEN_EXPIRES=7d
CLIENT_URL=https://your-frontend.vercel.app
COOKIE_SECURE=true
```

### Frontend

```
VITE_API_URL=https://your-backend.onrender.com
```

---

## 7. Future improvements (if extending in interview)

- Refresh token family / multi-device sessions table  
- Rate limiting (express-rate-limit) on auth routes  
- Email verification + password reset  
- CSRF double-submit for cookie endpoints  
- Access token in memory + Web Worker optional hardening  
- Automated tests (Jest/Supertest + React Testing Library)  
