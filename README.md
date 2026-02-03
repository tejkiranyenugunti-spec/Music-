# CineTunes - Movie Music Video Player

A domain-specific media application focused exclusively on movie music videos, with movie-scoped playback and multi-movie jukebox functionality.

![CineTunes](https://via.placeholder.com/800x400?text=CineTunes+-+Movie+Music+Videos)

## Features

- 🎬 **Movie-Centric Design**: Browse movies and their official song videos
- 🔒 **Movie-Scoped Playback**: Lock playback to a single movie's content
- 📻 **Multi-Movie Jukebox**: Create playlists spanning multiple movies
- 🔍 **Smart Search**: Find movies quickly with autocomplete
- 🏷️ **Tag Filtering**: Filter songs by mood (romantic, dance, energetic, etc.)
- 🎨 **Premium UI**: Cinema-inspired dark theme with glassmorphism effects
- ▶️ **YouTube Integration**: Real video playback with embedded player

## Project Structure

```
Music Video Player/
├── backend/                 # Node.js/Express API
│   ├── database/
│   │   ├── schema.sql      # Database structure
│   │   ├── seed.js         # Sample movie data
│   │   ├── db.js           # SQLite connection
│   │   └── init.js         # DB initialization
│   ├── routes/
│   │   ├── movies.js       # Movie CRUD endpoints
│   │   ├── search.js       # Search with curation
│   │   ├── sessions.js     # Playback session management
│   │   └── playlists.js    # Jukebox/playlist management
│   ├── server.js           # Express entry point
│   └── package.json
│
└── frontend/                # React/Vite application
    ├── src/
    │   ├── components/
    │   │   ├── HomePage.jsx
    │   │   ├── MoviePage.jsx
    │   │   ├── JukeboxPage.jsx
    │   │   ├── MiniPlayer.jsx
    │   │   ├── TrackCard.jsx
    │   │   └── SearchBar.jsx
    │   ├── context/
    │   │   └── PlaybackContext.jsx
    │   ├── App.jsx
    │   ├── main.jsx
    │   └── index.css
    ├── index.html
    ├── vite.config.js
    └── package.json
```

## Quick Start

### Prerequisites
- Node.js 18+ installed
- npm or yarn

### 1. Setup Backend

```bash
# Navigate to backend
cd backend

# Install dependencies
npm install

# Initialize database with seed data
npm run seed

# Start the server
npm run dev
```

The API will be available at `http://localhost:3001`

### 2. Setup Frontend

```bash
# Open a new terminal, navigate to frontend
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

The app will be available at `http://localhost:5173`

## API Endpoints

### Movies
- `GET /api/movies` - List all movies
- `GET /api/movies/:id` - Get movie details with tracks
- `GET /api/movies/:id/tracks` - Get tracks for a movie
- `GET /api/movies/:id/tracks/by-tag/:tag` - Filter tracks by tag

### Search
- `GET /api/search?q=<query>` - Search movies (returns curated official videos only)
- `GET /api/search/suggestions?q=<query>` - Get search suggestions

### Sessions (Movie-Scoped Playback)
- `POST /api/sessions` - Create a new playback session
- `GET /api/sessions/:id` - Get session state
- `PUT /api/sessions/:id` - Update session
- `GET /api/sessions/:id/next` - Get next track (within scope)
- `GET /api/sessions/:id/previous` - Get previous track (within scope)
- `DELETE /api/sessions/:id` - End session

### Playlists (Jukebox)
- `GET /api/playlists` - List user's playlists
- `POST /api/playlists` - Create a jukebox
- `GET /api/playlists/:id` - Get playlist details
- `PUT /api/playlists/:id` - Update playlist
- `DELETE /api/playlists/:id` - Delete playlist
- `GET /api/playlists/:id/tracks` - Get all tracks in jukebox

## Sample Data

The app comes pre-seeded with these Indian blockbusters:

| Movie | Language | Year | Songs |
|-------|----------|------|-------|
| Baahubali: The Beginning | Telugu | 2015 | 4 |
| Baahubali 2: The Conclusion | Telugu | 2017 | 4 |
| RRR | Telugu | 2022 | 5 |
| KGF: Chapter 1 | Kannada | 2018 | 3 |
| KGF: Chapter 2 | Kannada | 2022 | 3 |
| Pushpa: The Rise | Telugu | 2021 | 4 |

## Key Concepts

### Movie-Scoped Playback
When you start playing songs from a movie, the session is "locked" to that movie. The next/previous controls only navigate within that movie's songs. This prevents unrelated content from interrupting your experience.

### Jukebox Mode
Create multi-movie playlists for continuous playback. Songs play sequentially through each movie in your queue, or use shuffle to mix songs across all selected movies.

### Curation Engine
Search returns only official, high-quality videos. UGC (covers, fan edits) are excluded. Videos are ranked by quality score.

## Tech Stack

- **Backend**: Node.js, Express, better-sqlite3
- **Frontend**: React 18, Vite, React Router
- **Database**: SQLite (file-based, no server needed)
- **Video**: YouTube IFrame API
- **Styling**: Custom CSS with design system

## No Cloud Required

This app runs entirely on your local machine:
- SQLite stores data in a local file (`backend/database/movies.db`)
- No external database server needed
- No cloud services or API keys required
- Videos stream directly from YouTube

## License

MIT
