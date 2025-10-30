# How to Run Your Music Application

## Prerequisites
- MongoDB running on `mongodb://127.0.0.1:27017` (or update `.env` file)
- Node.js installed

## Quick Start

### 1. Start MongoDB
Make sure MongoDB is running on your system:
```bash
# If MongoDB is installed as a service, it should start automatically
# Or run manually:
mongod
```

### 2. Start the Backend Server (API)
Open a terminal in the project root and run:
```bash
cd server
node index.js
```
Or use the npm script:
```bash
cd server
npm run dev
```

The backend should run on **http://localhost:4000**

### 3. Start the Frontend Server
Open another terminal in the project root and run:
```bash
npm start
```

The frontend should run on **http://localhost:3000**

### 4. Open in Browser
Go to: **http://localhost:3000**

## How to Play Songs

### Login
1. Click "Try Demo Account" or create an account
2. You'll be logged into the music app

### Playing Songs
Once logged in, you can play songs in several ways:

1. **From Home Page**
   - Click on any song card to start playing
   - The music player at the bottom will show the current song

2. **From Search**
   - Use the search bar to find songs
   - Click any song to play it

3. **From Your Library**
   - Go to "Your Library"
   - Browse your songs
   - Click any song to play

4. **Player Controls**
   - **Play/Pause**: Click the play button to start/stop
   - **Next/Previous**: Skip to next or previous songs
   - **Volume**: Adjust with the volume slider
   - **Progress**: Drag the progress bar to jump to any point

### Other Features

- **Create Playlists**: Click the "+" button in the Playlists section
- **Music Journal**: Click "Music Journal" to write about songs
- **Sleep Timer**: Set a timer to automatically stop playback
- **Lyrics**: View lyrics while listening to songs

## Troubleshooting

### If songs don't play:
1. Check that the backend server is running on port 4000
2. Check that MongoDB is running
3. If you updated the schema, re-seed the database:
   ```bash
   cd server/seed
   node seedSongs.js
   ```

### If you get CORS errors:
- Make sure the backend server is running with CORS enabled
- Check that both servers are running on their respective ports

## Database Seeding

To re-seed the database with songs:
```bash
cd server/seed
node seedSongs.js
```

This will add 150 songs with unique audio URLs to your database.

## Default Ports
- Frontend: http://localhost:3000
- Backend API: http://localhost:4000
- MongoDB: mongodb://127.0.0.1:27017/musicverse

