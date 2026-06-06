# Frontend Setup Guide

## Overview

The Frontend is a **React 18** application that provides the tagging interface for users and an admin dashboard for conflict resolution and analytics.
this frontend is tested end to end with cypress library.


**Location:** `frontend/`
**Framework:** React 18 + Vite

---

## 🎯 Key Features

- **Tagger Login** - Users login by ID
- **Tweet Tagging Interface** - Label tweets as POSITIVE/NEGATIVE/UNSURE
- **Keyword Selection** - For POSITIVE labels, select relevant keywords
- **Admin Dashboard** - View and resolve conflicts
- **Analytics Dashboard** - Progress tracking and metrics

---

## � Data Flow Overview

How data flows through the entire system:

```
Database (PostgreSQL/Supabase)
    ↓
Backend API (FastAPI)
    ↓
Frontend UI (React)
    ├─ Display tweets, tags, keywords
    ├─ Taggers interact with interface
    └─ Submit tags/labels
    ↓
Backend API (receives tag submissions)
    ↓
Database (stores tags and activity logs)
```

**What happens:**
1. Database stores all tweets, taggers, tags, and keywords
2. Backend API retrieves data and serves it to the frontend
3. Frontend displays tweets to taggers in a clean interface
4. Taggers label tweets and select keywords
5. Frontend sends labels back to backend API
6. Backend stores the tags and activity logs in the database

---

## �📋 Prerequisites

- Node.js 16+ (includes npm)
- npm 7+
- Backend API running locally or remote

---

## 🚀 Quick Start

```bash
# 1. Navigate to frontend directory
cd frontend

# 2. Install dependencies
npm install

# 3. Start development server
npm run dev

# 4. Open browser
# Visit: http://localhost:5173
```

---

## 🔧 Configuration

### Environment Variables

Create `.env.local` in `frontend/` directory:

```env
# Backend API URL
VITE_API_BASE_URL=http://localhost:8000
# or for production:
# VITE_API_BASE_URL=https://your-backend-api.com
```

### Vite Configuration

The app is configured in `vite.config.js`:

```javascript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:8000',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, '')
      }
    }
  }
})
```

---

## 📁 Project Structure

```
frontend/
├── src/
│   ├── App.jsx                  # Main app component
│   ├── main.jsx                 # Entry point
│   ├── components/
│   │   ├── admin/               # Admin dashboard components
│   │   │   ├── ConflictResolver.jsx
│   │   │   └── AdminDashboard.jsx
│   │   ├── analytics/           # Analytics dashboard
│   │   │   ├── Analytics.jsx
│   │   │   └── Charts.jsx
│   │   └── tagger/              # Tagging interface
│   │       ├── TaggerInterface.jsx
│   │       ├── TweetCard.jsx
│   │       └── KeywordSelector.jsx
│   ├── pages/
│   │   ├── LoginPage.jsx        # User login
│   │   ├── TaggerPage.jsx       # Main tagging workflow
│   │   ├── AdminPage.jsx        # Admin interface
│   │   ├── [PageName].css
│   │   └── [PageName].jsx
│   ├── services/
│   │   ├── taggerService.js     # Tagger API calls
│   │   └── tweetsService.js     # Tweets API calls
│   └── utils/
│       └── conflictUtils.js     # Utility functions
├── cypress/                     # E2E tests
│   ├── e2e/
│   │   ├── login.cy.js
│   │   ├── tagger-workflow.cy.js
│   │   ├── tagger-integration.cy.js
│   │   ├── navigation.cy.js
│   │   └── smoke.cy.js
│   └── support/
│       └── e2e.js
├── cypress.config.js
├── package.json
├── vite.config.js
├── index.html
└── [other config files]
```

---

## 🏃 Running the Development Server

```bash
npm run dev
```

**Output:**
```
  VITE v5.0.0  ready in 150 ms

  ➜  Local:   http://localhost:5173/
  ➜  press h to show help
```

Access at `http://localhost:5173`

---

## 📦 Dependencies

Main dependencies:

```json
{
  "react": "^18.2.0",
  "react-dom": "^18.2.0",
  "react-router-dom": "^6.20.0",
  "@tanstack/react-query": "^5.90.19",
  "axios": "^1.13.2",
  "bootstrap": "^5.3.0",
  "react-bootstrap": "^2.10.10",
  "highcharts": "^12.5.0",
  "highcharts-react-official": "^3.2.3"
}
```

---

## 🎨 Main Pages

### 1. **LoginPage.jsx** - User Authentication
- Users enter their tagger ID
- Simple login form
- Routes to TaggerPage after login

```jsx
// Usage
import LoginPage from './pages/LoginPage'

// User enters ID → stores in session/localStorage
// Navigates to /tagger
```

### 2. **TaggerPage.jsx** - Main Tagging Interface
- Displays tweets one at a time
- Users label: POSITIVE / NEGATIVE / UNSURE
- If POSITIVE: select keywords
- Shows progress bar

```jsx
// Features:
// - Tweet display
// - Label buttons
// - Keyword multi-select
// - Next/Previous navigation
// - Save button
```

### 3. **AdminPage.jsx** - Admin Dashboard
- View conflicts (disagreements)
- Resolve conflicts with expert label
- View all tags and decisions

```jsx
// Features:
// - Conflict list
// - Side-by-side comparison
// - Expert decision form
// - Status tracking
```

### 4. **Analytics Dashboard**
- Tagging progress metrics
- Tagger agreement rates
- Conflict distribution
- Charts and visualizations
---


## 📚 Related Documentation

- **Backend API:** See [Backend Setup Guide](./03_BACKEND_SETUP.md)
- **Database Schema:** See [Database & Files Guide](./01_DATABASE_AND_FILES.md)

---

**Last Updated:** June 2026
