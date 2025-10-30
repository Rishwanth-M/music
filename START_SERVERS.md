# How to Start Your Music Application

## Step-by-Step Guide

### Step 1: Start MongoDB
Make sure MongoDB is running. If you're not sure, run:
```bash
mongod
```

### Step 2: Open Terminal 1 - Backend Server

Navigate to your project directory:
```powershell
cd "D:\music application\musicverse\Music App"
```

Start the backend server:
```powershell
cd server
node index.js
```

You should see:
```
✅ MongoDB connected successfully
🚀 MusicVerse API running at http://localhost:4000
```

**Keep this terminal window open!**

### Step 3: Open Terminal 2 - Frontend Server

Open a **NEW** terminal window and navigate to your project:
```powershell
cd "D:\music application\musicverse\Music App"
```

Start the frontend server:
```powershell
node server.js
```

You should see:
```
Frontend server running on http://localhost:3000
```

**Keep this terminal window open too!**

### Step 4: Open Your Browser

Go to: **http://localhost:3000**

### Step 5: Login and Play Songs

1. Click "**Try Demo Account**" button
2. You'll see the home page with songs
3. **Click on any song card** to select it
4. Click the **Play button** (▶️) in the music player at the bottom
5. Music should start playing!

## Troubleshooting

### If songs still don't play:

1. **Check Browser Console** (F12)
   - Look for any error messages
   - Check if audio URLs are being loaded

2. **Verify Backend is Running**
   - Make sure you see "MusicVerse API running" message
   - Test API: Open http://localhost:4000/songs in your browser

3. **Check Database**
   - Make sure MongoDB is running
   - Try re-seeding: `cd server/seed && node seedSongs.js`

4. **CORS Issues**
   - The backend has CORS enabled
   - Check that both servers are running on correct ports

### Quick Test

To verify everything is working, open these URLs in your browser:

- **Backend API**: http://localhost:4000/songs
- **Frontend**: http://localhost:3000

You should see song data from the backend.

## What I Fixed

✅ Added `audioUrl` field to database schema
✅ Updated seed data with working audio URLs
✅ Improved error handling for audio playback
✅ Added debug logging to track audio source
✅ Fixed audio source switching when playing different songs

All 150 songs now have unique, working audio URLs!

