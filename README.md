# 🌱 Kisan Setu | किसान सेतु

> **India's smart platform connecting Farmers and Agricultural Laborers**

A full-stack, mobile-first web application built with React + Node.js + MongoDB.

---

## 📁 Folder Structure

```
kisan-setu/
├── client/                          # React frontend (Vite)
│   └── src/
│       ├── components/
│       │   ├── common/              # Navbar, BottomNav, Spinner, WeatherWidget, ProtectedRoute
│       │   ├── auth/                # (extendable auth components)
│       │   ├── farmer/              # (extendable farmer components)
│       │   └── labor/               # (extendable labor components)
│       ├── context/
│       │   └── AuthContext.jsx      # Global auth state
│       ├── hooks/
│       │   └── index.js             # useFetch, useGeolocation, useForm, usePagination
│       ├── pages/
│       │   ├── HomePage.jsx         # Public landing page
│       │   ├── LoginPage.jsx        # Phone OTP + Email auth
│       │   ├── RoleSelectPage.jsx   # Choose Farmer / Laborer
│       │   ├── FarmerDashboard.jsx
│       │   ├── LaborDashboard.jsx
│       │   ├── JobsPage.jsx         # Labor: browse jobs
│       │   ├── CreateJobPage.jsx    # Farmer: post job
│       │   ├── MyJobsPage.jsx       # Farmer: manage jobs + applicants
│       │   ├── LaborersPage.jsx     # Farmer: browse laborers
│       │   ├── AttendancePage.jsx   # Attendance marking & tracking
│       │   ├── CropPricesPage.jsx   # Live mandi prices
│       │   ├── CropRecommendPage.jsx # Crop recommendation engine
│       │   ├── VideosPage.jsx       # YouTube farming videos
│       │   ├── NearbyPage.jsx       # Agri centers + Google Maps
│       │   ├── MarketDemandPage.jsx # Labor demand by state
│       │   ├── ProfilePage.jsx
│       │   └── NotFoundPage.jsx
│       ├── services/
│       │   ├── api.service.js       # Axios client for backend
│       │   ├── firebase.service.js  # Firebase auth helpers
│       │   ├── weather.service.js   # OpenWeather API
│       │   └── youtube.service.js   # YouTube Data API
│       └── utils/
│           └── index.js             # Formatters, constants, helpers
│
└── server/                          # Node.js + Express backend
    ├── config/
    │   ├── db.js                    # MongoDB connection
    │   └── firebase.js              # Firebase Admin SDK
    ├── controllers/
    │   ├── auth.controller.js       # Sync user, set role
    │   ├── user.controller.js       # Profile CRUD, laborers list
    │   ├── job.controller.js        # Job CRUD + applications
    │   ├── attendance.controller.js # Mark and view attendance
    │   └── crop.controller.js       # Prices + recommendations
    ├── middleware/
    │   └── auth.middleware.js       # Firebase token verification
    ├── models/
    │   ├── User.model.js
    │   ├── Job.model.js
    │   └── Attendance.model.js
    ├── routes/
    │   ├── auth.routes.js
    │   ├── user.routes.js
    │   ├── job.routes.js
    │   ├── attendance.routes.js
    │   └── crop.routes.js
    └── index.js                     # Express server entry
```

---

## 🚀 Setup Instructions

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)
- Firebase project
- API keys (OpenWeather, YouTube, Google Maps)

---

### Step 1 — Clone & Install

```bash
git clone <your-repo-url>
cd kisan-setu

# Install root + all dependencies
npm install
cd client && npm install
cd ../server && npm install
```

---

### Step 2 — Configure Firebase

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create a new project → Enable **Authentication**
3. Enable **Phone** and **Email/Password** sign-in methods
4. Get your **Web App config** (Project Settings → Your Apps)
5. Get **Service Account** JSON (Project Settings → Service Accounts → Generate new private key)

---

### Step 3 — Client Environment Variables

```bash
cd client
cp .env.example .env
```

Edit `client/.env`:
```env
VITE_FIREBASE_API_KEY=AIzaSy...
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
VITE_FIREBASE_APP_ID=1:123456789:web:abc123

VITE_OPENWEATHER_API_KEY=your_key_here      # https://openweathermap.org/api
VITE_YOUTUBE_API_KEY=your_key_here          # https://console.cloud.google.com
VITE_GOOGLE_MAPS_API_KEY=your_key_here      # Enable Maps JS + Places APIs

VITE_API_BASE_URL=http://localhost:5000/api
```

---

### Step 4 — Server Environment Variables

```bash
cd server
cp .env.example .env
```

Edit `server/.env`:
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/kisan-setu
CLIENT_URL=http://localhost:5173

FIREBASE_PROJECT_ID=your-project-id
FIREBASE_CLIENT_EMAIL=firebase-adminsdk-xxxx@your-project.iam.gserviceaccount.com
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nMIIEv...\n-----END PRIVATE KEY-----\n"
```

> **Tip:** Copy the `private_key` field from the downloaded service account JSON. Keep the `\n` newlines.

---

### Step 5 — Run the App

**Option A: Run both together (recommended)**
```bash
# From root directory
npm run dev
```

**Option B: Run separately**
```bash
# Terminal 1 — Backend
cd server && npm run dev

# Terminal 2 — Frontend
cd client && npm run dev
```

- Frontend: http://localhost:5173
- Backend API: http://localhost:5000
- Health check: http://localhost:5000/health

---

## 🌐 API Endpoints

### Auth
| Method | Route | Description |
|--------|-------|-------------|
| POST | `/api/auth/sync` | Sync Firebase user to MongoDB |
| PUT | `/api/auth/role` | Set farmer/labor role + profile |

### Users
| Method | Route | Description |
|--------|-------|-------------|
| GET | `/api/users/me` | Get current user |
| PUT | `/api/users/me` | Update profile |
| GET | `/api/users/laborers` | List laborers (for farmers) |
| GET | `/api/users/:id` | Get user by ID |

### Jobs
| Method | Route | Description |
|--------|-------|-------------|
| GET | `/api/jobs` | List open jobs |
| POST | `/api/jobs` | Create job (farmer) |
| GET | `/api/jobs/my` | Farmer's jobs |
| GET | `/api/jobs/:id` | Job detail |
| POST | `/api/jobs/:id/apply` | Apply to job (labor) |
| PUT | `/api/jobs/:id/applications/:appId` | Accept/reject application |
| PUT | `/api/jobs/:id/status` | Update job status |

### Attendance
| Method | Route | Description |
|--------|-------|-------------|
| POST | `/api/attendance` | Mark attendance |
| GET | `/api/attendance/job/:jobId` | Get job attendance |
| GET | `/api/attendance/my` | Labor's own attendance |

### Crops
| Method | Route | Description |
|--------|-------|-------------|
| GET | `/api/crops/prices` | Get mandi prices |
| POST | `/api/crops/recommend` | Get crop recommendations |

---

## ✨ Features

### For Farmers 👨‍🌾
- **Hire Labour** — Browse laborers by state, skill, availability
- **Post Jobs** — Create job listings with location, wage, skill requirements
- **Manage Applicants** — Accept/reject labor applications
- **Attendance Tracker** — Mark daily attendance (Present/Absent/Half-day)
- **Live Crop Prices** — Mandi rates with trend indicators
- **Crop Recommendation** — Smart suggestions based on season, soil, rainfall
- **Expert Videos** — Curated farming technique videos
- **Agri Centers Map** — Find nearby KVK, PACS, soil labs

### For Laborers 👷
- **Find Work** — Browse & apply to farm jobs
- **Market Demand** — State-wise labor demand heatmap
- **Skill Videos** — Training videos to upskill
- **Attendance History** — Track work days and earnings
- **Training Centers** — Nearby ITI and Skill India centers
- **Profile & Skills** — Showcase skills, set wage expectations

### Common Features
- 🔐 Firebase Phone OTP + Email authentication
- 🌦️ Real-time weather widget (5-day forecast)
- 📱 Mobile-first responsive design
- ⚡ Loading states & skeleton screens
- 🛡️ Rate limiting, CORS, Helmet security
- 🗺️ Google Maps integration for nearby centers
- 📊 Graceful fallbacks when APIs are not configured

---

## 🔧 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Vite, Tailwind CSS |
| Backend | Node.js, Express 4 |
| Database | MongoDB, Mongoose |
| Auth | Firebase Authentication |
| Maps | Google Maps JS API + Places |
| Weather | OpenWeatherMap API |
| Videos | YouTube Data API v3 |
| Icons | Lucide React |

---

## 🚀 Production Deployment

### Frontend (Vercel / Netlify)
```bash
cd client
npm run build
# Deploy the /dist folder
```

### Backend (Railway / Render / EC2)
```bash
cd server
npm start
```

Set all environment variables in your hosting dashboard.

---

## 📞 Support

- Kisan Call Centre: **1800-180-1551** (Toll Free)
- PM Kisan Helpline: **155261**
