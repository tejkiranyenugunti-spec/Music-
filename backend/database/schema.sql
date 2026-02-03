-- Movie Music Video Player Database Schema

-- Core Entities
CREATE TABLE IF NOT EXISTS movies (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    language TEXT,
    year INTEGER,
    director TEXT,
    cast TEXT,  -- JSON array
    poster_url TEXT,
    backdrop_url TEXT,
    description TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS tracks (
    id TEXT PRIMARY KEY,
    movie_id TEXT NOT NULL,
    title TEXT NOT NULL,
    duration_seconds INTEGER,
    track_index INTEGER,  -- Order within movie
    singers TEXT,  -- JSON array
    composers TEXT,  -- JSON array
    lyricists TEXT,  -- JSON array
    thumbnail_url TEXT,
    FOREIGN KEY (movie_id) REFERENCES movies(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS videos (
    id TEXT PRIMARY KEY,
    track_id TEXT NOT NULL,
    video_type TEXT CHECK(video_type IN ('official', 'lyric', 'performance')) DEFAULT 'official',
    source TEXT CHECK(source IN ('youtube', 'vimeo', 'direct')) DEFAULT 'youtube',
    source_id TEXT NOT NULL,  -- YouTube video ID, etc.
    resolution INTEGER DEFAULT 1080,  -- 720, 1080, 2160
    audio_bitrate INTEGER DEFAULT 320,  -- kbps
    is_canonical BOOLEAN DEFAULT TRUE,
    quality_score REAL DEFAULT 0.9,  -- 0-1 score for ranking
    FOREIGN KEY (track_id) REFERENCES tracks(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS tags (
    id TEXT PRIMARY KEY,
    name TEXT UNIQUE NOT NULL,
    category TEXT  -- 'mood', 'genre', 'tempo'
);

CREATE TABLE IF NOT EXISTS track_tags (
    track_id TEXT,
    tag_id TEXT,
    PRIMARY KEY (track_id, tag_id),
    FOREIGN KEY (track_id) REFERENCES tracks(id) ON DELETE CASCADE,
    FOREIGN KEY (tag_id) REFERENCES tags(id) ON DELETE CASCADE
);

-- User-related
CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    username TEXT UNIQUE NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS playlists (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    name TEXT NOT NULL,
    type TEXT CHECK(type IN ('movie_jukebox', 'custom')) DEFAULT 'movie_jukebox',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS playlist_movies (
    playlist_id TEXT,
    movie_id TEXT,
    position INTEGER,
    PRIMARY KEY (playlist_id, movie_id),
    FOREIGN KEY (playlist_id) REFERENCES playlists(id) ON DELETE CASCADE,
    FOREIGN KEY (movie_id) REFERENCES movies(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS playback_sessions (
    id TEXT PRIMARY KEY,
    user_id TEXT,
    scope_type TEXT CHECK(scope_type IN ('movie', 'jukebox')) DEFAULT 'movie',
    scope_id TEXT,  -- movie_id or playlist_id
    current_track_index INTEGER DEFAULT 0,
    is_locked BOOLEAN DEFAULT 1,
    shuffle_mode BOOLEAN DEFAULT 0,
    shuffle_order TEXT,  -- JSON array of track indices for shuffle
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_tracks_movie ON tracks(movie_id);
CREATE INDEX IF NOT EXISTS idx_videos_track ON videos(track_id);
CREATE INDEX IF NOT EXISTS idx_track_tags_track ON track_tags(track_id);
CREATE INDEX IF NOT EXISTS idx_track_tags_tag ON track_tags(tag_id);
CREATE INDEX IF NOT EXISTS idx_playlist_movies_playlist ON playlist_movies(playlist_id);
CREATE INDEX IF NOT EXISTS idx_sessions_user ON playback_sessions(user_id);
