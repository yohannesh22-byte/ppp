# 📦 Inventory Tracker

**Boutique store inventory management and theft prevention system.**

A full-stack web app with a **worker barcode scanner portal** and a **secure owner dashboard**. Workers scan items via camera; the owner receives email notifications and manages inventory through a PIN-protected portal.

---

## ✨ Features

| Area | Capability |
|------|-----------|
| **Auth** | Email/password login, JWT sessions, role-based access |
| **Worker Portal** | Camera-based barcode & QR scanner (ZXing), real-time scan feedback |
| **Owner Portal** | PIN-protected (6-digit), dashboard, full inventory CRUD |
| **Notifications** | SendGrid email to owner on every scan |
| **Inventory** | Add / edit / delete items, stock levels, low-stock alerts |
| **Dashboard** | Today's revenue, out-of-stock & low-stock counts |
| **Scan History** | Paginated audit log, filterable by date |
| **Settings** | Change PIN, change notification email, light/dark theme |
| **Security** | Helmet, CORS, rate limiting, bcrypt, JWT, input validation |

---

## 🗂 Project Structure

```
inventory-tracker/
├── backend/                  # Node.js + Express API
│   ├── src/
│   │   ├── config/           # Database connection
│   │   ├── controllers/      # Route handlers
│   │   ├── middleware/        # Auth, error handling
│   │   ├── models/           # Mongoose schemas
│   │   ├── routes/           # Express routers
│   │   └── utils/            # Email helper, seed script
│   ├── .env.example
│   └── package.json
├── frontend/                 # React app
│   ├── src/
│   │   ├── components/       # Shared + owner + worker UI
│   │   ├── context/          # Auth & theme context
│   │   ├── pages/            # Top-level route pages
│   │   └── utils/            # Axios instance
│   ├── public/
│   ├── .env.example
│   └── package.json
├── .gitignore
├── package.json              # Convenience scripts
└── README.md
```

---

## 🚀 Quick Start (Local)

### Prerequisites

- **Node.js** 18+
- **MongoDB** (local or [MongoDB Atlas](https://www.mongodb.com/atlas))
- **SendGrid** account (free tier works for testing)

### 1 — Clone and install

```bash
git clone https://github.com/YOUR_USERNAME/inventory-tracker.git
cd inventory-tracker
npm run install:all
```

### 2 — Configure the backend

```bash
cp backend/.env.example backend/.env
```

Open `backend/.env` and fill in:

```env
PORT=5000
NODE_ENV=development

# MongoDB
MONGODB_URI=mongodb://localhost:27017/inventory_tracker
# OR for Atlas:
# MONGODB_URI=mongodb+srv://<user>:<pass>@cluster.mongodb.net/inventory_tracker

# JWT — generate a strong secret:
# node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
JWT_SECRET=your_very_long_random_secret_here
JWT_EXPIRES_IN=7d

# SendGrid
SENDGRID_API_KEY=SG.your_api_key_here
SENDGRID_FROM_EMAIL=noreply@yourdomain.com
SENDGRID_FROM_NAME=Inventory Tracker

# Owner defaults (used on first run only; changeable in settings)
DEFAULT_OWNER_PIN=123456
DEFAULT_NOTIFICATION_EMAIL=owner@yourdomain.com

# Frontend origin for CORS
FRONTEND_URL=http://localhost:3000
```

### 3 — Configure the frontend

```bash
cp frontend/.env.example frontend/.env
```

For local development the proxy in `frontend/package.json` handles API calls,
so you only need to change this if you're pointing at a remote backend:

```env
REACT_APP_API_URL=http://localhost:5000/api
```

### 4 — Seed the database (optional but recommended)

Creates demo accounts and 10 sample boutique inventory items:

```bash
npm run seed
```

Demo credentials created:
| Role | Email | Password | PIN |
|------|-------|----------|-----|
| Owner | owner@demo.com | password123 | 123456 |
| Worker | worker@demo.com | password123 | — |

### 5 — Run in development

Open two terminals:

```bash
# Terminal 1 — backend
npm run dev:backend

# Terminal 2 — frontend
npm run dev:frontend
```

Visit **http://localhost:3000**

---

## 🔧 Environment Variables Reference

### Backend (`backend/.env`)

| Variable | Required | Description |
|----------|----------|-------------|
| `PORT` | No | API port (default: 5000) |
| `NODE_ENV` | No | `development` or `production` |
| `MONGODB_URI` | **Yes** | MongoDB connection string |
| `JWT_SECRET` | **Yes** | Long random string for signing tokens |
| `JWT_EXPIRES_IN` | No | Token lifetime (default: `7d`) |
| `SENDGRID_API_KEY` | **Yes** | From SendGrid dashboard → API Keys |
| `SENDGRID_FROM_EMAIL` | **Yes** | Verified sender email in SendGrid |
| `SENDGRID_FROM_NAME` | No | Display name for notification emails |
| `DEFAULT_OWNER_PIN` | No | Initial 6-digit PIN (default: `123456`) |
| `DEFAULT_NOTIFICATION_EMAIL` | No | Where scan alerts are sent initially |
| `FRONTEND_URL` | **Yes** | Frontend origin for CORS (e.g. `https://yourdomain.com`) |

### Frontend (`frontend/.env`)

| Variable | Required | Description |
|----------|----------|-------------|
| `REACT_APP_API_URL` | No | Backend URL (defaults to `/api` via proxy) |

---

## 🌐 Deployment

### Option D — GitHub Pages (frontend) + Render (backend) + Atlas (database) — free

This is the cheapest path to a live deployment, using entirely free tiers.

**1. Database — MongoDB Atlas**
- Create a free M0 cluster at [mongodb.com/atlas](https://www.mongodb.com/atlas)
- Create a database user, and under Network Access allow `0.0.0.0/0` (Render's free tier has no static IP)
- Copy the connection string — looks like `mongodb+srv://<user>:<pass>@cluster0.xxxxx.mongodb.net/inventory_tracker`

**2. Backend — Render**
- [render.com](https://render.com) → New → Web Service → connect your GitHub repo
- Root directory: `backend` · Build command: `npm install` · Start command: `node src/server.js`
- Add all variables from `backend/.env.example` in the Environment tab, with:
  - `MONGODB_URI` → your Atlas string
  - `FRONTEND_URL` → `https://YOUR_USERNAME.github.io` (your Pages origin — **no trailing path**, no trailing slash)
- Deploy and note the resulting URL, e.g. `https://your-app.onrender.com`
- ⚠️ Free Render services sleep after 15 minutes of inactivity; the first request after sleeping can take 30–50s to wake up

**3. Frontend — GitHub Pages**
- In `frontend/package.json`, set `"homepage"` to your actual Pages URL, e.g. `https://YOUR_USERNAME.github.io/YOUR_REPO`
- Create `frontend/.env` with `REACT_APP_API_URL=https://your-app.onrender.com/api` (your live Render URL from step 2, **with** `/api`)
- From the `frontend/` directory:
  ```bash
  npm install
  npm run deploy
  ```
  This builds the app and pushes it to a `gh-pages` branch automatically (via the `gh-pages` package).
- In your repo's **Settings → Pages**, set the source to the `gh-pages` branch (not `main`) if it isn't already

**Why this matters:** GitHub Pages only serves static files — it cannot run the Express backend, and it will not build the React app for you. If you push the raw `frontend/src` folder without running `npm run deploy`, GitHub Pages has nothing to serve and may fall back to auto-rendering your README.md instead of the app. Always deploy the **built** output (the `gh-pages` branch / `build` folder), never the source folder, as your Pages source.

A `.nojekyll` file and a GitHub Pages SPA-routing shim (`404.html` + a small redirect script in `index.html`) are already included in `frontend/public/` so that:
- GitHub doesn't try to process the build through Jekyll
- Direct links or hard refreshes on routes like `/owner` or `/worker` don't 404 — they're redirected back through `index.html` so React Router can take over

---

### Option A — Railway (recommended, free tier available)

**Backend:**
1. Create a new Railway project
2. Add a **MongoDB** plugin or connect Atlas
3. Deploy from the `backend/` directory
4. Set all env variables in Railway's Variables tab
5. Note the generated URL (e.g. `https://your-app.railway.app`)

**Frontend:**
1. In the same or a new Railway project, add a service from `frontend/`
2. Set `REACT_APP_API_URL=https://your-backend.railway.app/api`
3. Build command: `npm run build` | Publish directory: `build`

---

### Option B — Render

**Backend (Web Service):**
- Root directory: `backend`
- Build command: `npm install`
- Start command: `node src/server.js`
- Set all env variables in the Environment tab

**Frontend (Static Site):**
- Root directory: `frontend`
- Build command: `npm install && npm run build`
- Publish directory: `build`
- Set `REACT_APP_API_URL` to your backend Render URL

---

### Option C — VPS / Custom Domain

```bash
# On your server
git clone ... && cd inventory-tracker

# Backend — use PM2 for process management
cd backend
cp .env.example .env  # fill in production values
npm install
npm install -g pm2
pm2 start src/server.js --name inventory-api
pm2 save && pm2 startup

# Frontend — build and serve via Nginx
cd ../frontend
cp .env.example .env  # set REACT_APP_API_URL
npm install && npm run build
# Copy build/ to your Nginx webroot
```

**Nginx config snippet:**
```nginx
server {
    server_name yourdomain.com;

    # Frontend
    root /var/www/inventory-tracker/frontend/build;
    index index.html;
    location / { try_files $uri /index.html; }

    # Backend API proxy
    location /api {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

Then run `certbot --nginx -d yourdomain.com` for HTTPS.

---

## 🔒 Security Notes

- **Passwords** are hashed with bcrypt (cost factor 12)
- **Owner PIN** is also bcrypt-hashed — the raw PIN is never stored
- **JWT tokens** expire after 7 days; store in `localStorage` (update to `httpOnly` cookie for higher security)
- **Rate limiting** is applied globally (100 req/15 min) and strictly on auth routes (20 req/15 min)
- **Helmet** sets secure HTTP headers
- **Input validation** via `express-validator` on all write endpoints
- **Soft deletes** — items are never permanently removed; `isActive: false` preserves audit history

---

## 🛠 Common Issues

| Problem | Fix |
|---------|-----|
| GitHub Pages shows the README instead of the app | You deployed the source folder, not a build. Run `npm run deploy` from `frontend/` (see Option D above) — never set Pages to serve `main` branch source directly |
| Camera won't start | Must be served over **HTTPS** or `localhost`; check browser camera permissions |
| Emails not sending | Verify SendGrid API key and that the `FROM` email is a verified sender |
| MongoDB connection fails | Check `MONGODB_URI` format; for Atlas, whitelist your server IP |
| CORS errors | Ensure `FRONTEND_URL` in backend `.env` exactly matches your frontend origin (no trailing slash) |
| "No item found for barcode" | Items must have a `barcode` field set; use the owner portal to add/edit items |
| 404 on refresh / direct link (e.g. `/owner`) | Confirm `frontend/public/404.html` and the redirect script in `index.html` were included in your build |

---

## 📄 API Endpoints

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/api/auth/register` | Public | Register worker account |
| POST | `/api/auth/login` | Public | Login |
| GET | `/api/auth/me` | JWT | Get current user |
| GET | `/api/inventory` | JWT | List items |
| POST | `/api/inventory` | Owner JWT | Add item |
| PUT | `/api/inventory/:id` | Owner JWT | Edit item |
| DELETE | `/api/inventory/:id` | Owner JWT | Remove item |
| GET | `/api/inventory/stats/summary` | JWT | Dashboard stats |
| GET | `/api/inventory/barcode/:code` | JWT | Look up by barcode |
| POST | `/api/scan` | JWT | Process scan |
| GET | `/api/scan/history` | Owner JWT | Scan log |
| GET | `/api/scan/today-sales` | Owner JWT | Today's revenue |
| POST | `/api/owner/verify-pin` | JWT | Verify owner PIN |
| GET | `/api/owner/settings` | Owner JWT | Get settings |
| PATCH | `/api/owner/settings` | Owner JWT | Update settings |
| PATCH | `/api/owner/change-pin` | Owner JWT | Change PIN |

---

## 🤝 Contributing

1. Fork the repo
2. Create a feature branch: `git checkout -b feature/your-feature`
3. Commit your changes: `git commit -m 'Add your feature'`
4. Push: `git push origin feature/your-feature`
5. Open a Pull Request

---

## 📝 License

MIT — free to use and modify for personal and commercial projects.
