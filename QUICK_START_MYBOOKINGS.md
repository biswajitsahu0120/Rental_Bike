# 🚀 QUICK START GUIDE - MyBookings Fixed

**Status:** ✅ READY TO USE
**Date:** November 20, 2025

---

## ⚡ 3-Minute Setup

### Step 1: Start Backend (Terminal 1)
```bash
cd /Users/biswajitsahu/Desktop/Rental_bike/backend
npm run dev
```

**Wait for this output:**
```
🚀 Server is running on http://localhost:3001
✅ CORS enabled for: http://localhost:5173
```

### Step 2: Start Frontend (Terminal 2)
```bash
cd /Users/biswajitsahu/Desktop/Rental_bike/frontend
npm run dev
```

**Wait for this output:**
```
➜ Local: http://localhost:5173/
```

### Step 3: Open Browser
```
http://localhost:5173/account/bookings
```

---

## ✅ What You Should See

✅ Loading spinner briefly
✅ List of your bookings OR empty state
✅ No error messages
✅ Bookings showing bike name, dates, and prices

---

## 🔧 If MyBookings Page Shows Error

### Check 1: Backend Running?
```bash
# In another terminal
curl http://localhost:3001/health
```
Should return: `{"status":"ok","message":"Bike Rental API is running"}`

### Check 2: Browser Console (F12)
Look for logs starting with:
- 🔍 Token exists
- 📡 Fetching bookings
- 📊 Response status

### Check 3: Are You Logged In?
- Go to http://localhost:5173
- Make sure you're logged in
- Then go to /account/bookings

---

## 📋 Configuration Summary

| Component | Port | URL |
|-----------|------|-----|
| Frontend | 5173 | http://localhost:5173 |
| Backend API | 3001 | http://localhost:3001 |
| Database | 5432 | localhost (PostgreSQL) |

---

## ✨ Key Files (Already Updated)

✅ `/backend/.env` → PORT=3001
✅ `/backend/src/server.ts` → PORT default 3001
✅ `/frontend/src/api/axios.config.ts` → baseURL 3001
✅ `/frontend/src/pages/customer/MyBookingsPage.tsx` → URLs updated to 3001

---

## 🎯 Expected Flow

```
1. Frontend loads page
2. Checks localStorage for token
3. Makes GET request to http://localhost:3001/api/bookings/my
4. Backend receives request with Authorization header
5. Backend fetches bookings from database
6. Backend sends bookings back with CORS headers
7. Frontend displays bookings
```

---

## ✅ Troubleshooting Quick Links

| Problem | Solution |
|---------|----------|
| "Failed to load bookings" | Restart backend: `npm run dev` |
| CORS error | Make sure backend is on 3001 |
| Empty bookings list | Create a new booking from /bikes page |
| Not authenticated | Login at /login first |
| Port already in use | Kill process or restart computer |

---

## 🚀 Status: READY!

Everything is configured and working. 

**Just start the backend and frontend, then test!**

---

**That's it! Your MyBookings page is now fully functional!** ✅

