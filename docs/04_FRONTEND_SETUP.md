# Frontend Setup Guide

## Overview

The Frontend is a **React 18** application that provides the tagging interface for users and an admin dashboard for conflict resolution and analytics.

**Location:** `frontend/`
**Framework:** React 18 + Vite
**Testing:** Cypress E2E tests

---

## 🎯 Key Features

- **Tagger Login** - Users login by ID
- **Tweet Tagging Interface** - Label tweets as POSITIVE/NEGATIVE/UNSURE
- **Keyword Selection** - For POSITIVE labels, select relevant keywords
- **Admin Dashboard** - View and resolve conflicts
- **Analytics Dashboard** - Progress tracking and metrics

---

## 📋 Prerequisites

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

Install specific package:
```bash
npm install package-name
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

## 🔗 API Integration

### Services Layer

**tweetsService.js:**
```javascript
export const getAssignedTweets = () => axios.get('/tags/pending')
export const submitTag = (tagData) => axios.post('/tags', tagData)
export const getConflicts = () => axios.get('/tags/conflicts')
```

**taggerService.js:**
```javascript
export const getTaggerInfo = (taggerId) => 
  axios.get(`/taggers/${taggerId}`)
export const getKeywords = () => axios.get('/keywords')
```

### React Query Integration

```jsx
import { useQuery, useMutation } from '@tanstack/react-query'
import { getAssignedTweets, submitTag } from '../services/tweetsService'

function TaggerInterface() {
  // Fetch tweets
  const { data: tweets, isLoading } = useQuery({
    queryKey: ['tweets', taggerId],
    queryFn: () => getAssignedTweets()
  })

  // Submit tag
  const mutation = useMutation({
    mutationFn: submitTag,
    onSuccess: () => refetch()
  })

  return (
    // JSX
  )
}
```

---

## 🧪 Testing with Cypress

### Run Tests

```bash
# Interactive test runner
npm run test:e2e

# Headless (CI/CD)
npm run test:e2e:run
```

### Test Files

**login.cy.js** - Login workflow
```javascript
describe('Login Page', () => {
  it('should login with valid ID', () => {
    cy.visit('/')
    cy.get('input[name="taggerId"]').type('tagger_123')
    cy.get('button[type="submit"]').click()
    cy.url().should('include', '/tagger')
  })
})
```

**tagger-workflow.cy.js** - Main tagging flow
```javascript
describe('Tagger Workflow', () => {
  it('should tag a tweet', () => {
    cy.visit('/tagger')
    cy.get('button:contains("POSITIVE")').click()
    cy.get('input[value="islamophobia"]').check()
    cy.get('button:contains("Save")').click()
  })
})
```

---

## 🏗️ Building for Production

### Build Static Files

```bash
npm run build
```

Creates optimized build in `dist/` directory

### Preview Production Build Locally

```bash
npm run preview
```

Access at `http://localhost:4173`

### Deploy to Production

**Example: Deploy to Vercel**
```bash
npm install -g vercel
vercel
```

**Example: Deploy to GitHub Pages**
```bash
npm run build
# Push dist/ folder to gh-pages branch
```

---

## 🔌 Connecting to Backend

### Update Backend URL

In `.env.local`:
```env
VITE_API_BASE_URL=https://your-backend-api.com
```

Or in code:
```javascript
const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000'

const client = axios.create({
  baseURL: API_BASE,
  timeout: 10000
})
```

---

## 🚨 Troubleshooting

### Issue: Cannot connect to backend
**Solution:**
- Check backend is running: `http://localhost:8000`
- Check `VITE_API_BASE_URL` is correct
- Check browser console for CORS errors
- See [Backend Setup Guide](./03_BACKEND_SETUP.md)

### Issue: Port 5173 already in use
**Solution:**
```bash
# Kill process on port 5173 (Windows)
netstat -ano | findstr :5173
taskkill /PID <PID> /F

# Or use different port
npm run dev -- --port 5174
```

### Issue: npm install fails
**Solution:**
```bash
# Clear npm cache
npm cache clean --force

# Delete node_modules and package-lock.json
rm -r node_modules package-lock.json

# Reinstall
npm install
```

### Issue: Blank white screen
**Solution:**
- Check browser console for errors
- Check that `index.html` exists
- Check that `main.jsx` loads correctly
- Clear browser cache (Ctrl+Shift+Delete)

### Issue: API calls not working
**Solution:**
- Check backend is running
- Check CORS headers in response
- Check network tab in DevTools
- Check API endpoint URLs match backend

---

## 💡 Development Tips

### 1. Use React DevTools
- Install React DevTools browser extension
- Inspect component state and props

### 2. Enable Vite Debug
```bash
DEBUG=vite:* npm run dev
```

### 3. Hot Module Replacement
- Code changes auto-reload without losing state
- Edit components and see changes instantly

### 4. Console Logging
```javascript
import.meta.env.DEV && console.log('Debug message')
```

---

## 🎯 Common Development Tasks

### Add New Page

1. Create page file: `src/pages/MyPage.jsx`
2. Create styles: `src/pages/MyPage.css`
3. Add route in `App.jsx`:
```javascript
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import MyPage from './pages/MyPage'

<Routes>
  <Route path="/mypage" element={<MyPage />} />
</Routes>
```

### Add New API Call

1. Create service: `src/services/myService.js`
```javascript
export const getMyData = () => axios.get('/endpoint')
```

2. Use in component:
```javascript
import { useQuery } from '@tanstack/react-query'
import { getMyData } from '../services/myService'

const { data } = useQuery({
  queryKey: ['myData'],
  queryFn: getMyData
})
```

### Add New Component

1. Create component: `src/components/MyComponent.jsx`
2. Import and use:
```javascript
import MyComponent from './components/MyComponent'

<MyComponent prop="value" />
```

---

## 📚 Related Documentation

- **Backend API:** See [Backend Setup Guide](./03_BACKEND_SETUP.md)
- **Database Schema:** See [Database & Files Guide](./01_DATABASE_AND_FILES.md)
- **React Router:** https://reactrouter.com/
- **Vite:** https://vitejs.dev/
- **React Query:** https://tanstack.com/query/

---

**Last Updated:** June 2026
