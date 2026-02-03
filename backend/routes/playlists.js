import express from 'express';
import db from '../database/db.js';
import { v4 as uuidv4 } from 'uuid';

const router = express.Router();

// GET /api/playlists - List user's playlists (jukeboxes)
router.get('/', (req, res) => {
    try {
        const userId = req.query.user_id || 'guest';

        const playlists = db.prepare(`
            SELECT 
                p.*,
                COUNT(pm.movie_id) as movie_count,
                (
                    SELECT COUNT(*)
                    FROM playlist_movies pm2
                    JOIN tracks t ON t.movie_id = pm2.movie_id
                    WHERE pm2.playlist_id = p.id
                ) as track_count
            FROM playlists p
            LEFT JOIN playlist_movies pm ON pm.playlist_id = p.id
            LEFT JOIN users u ON u.id = p.user_id
            WHERE u.username = ? OR p.user_id = ?
            GROUP BY p.id
            ORDER BY p.updated_at DESC
        `).all(userId, userId);

        res.json(playlists);
    } catch (error) {
        console.error('Error fetching playlists:', error);
        res.status(500).json({ error: 'Failed to fetch playlists' });
    }
});

// POST /api/playlists - Create a new jukebox
router.post('/', (req, res) => {
    try {
        const { name, movie_ids, user_id } = req.body;

        if (!name) {
            return res.status(400).json({ error: 'Name is required' });
        }

        // Get or create user
        let user = db.prepare('SELECT id FROM users WHERE username = ?').get(user_id || 'guest');
        if (!user) {
            const newUserId = uuidv4();
            db.prepare('INSERT INTO users (id, username) VALUES (?, ?)').run(newUserId, user_id || 'guest');
            user = { id: newUserId };
        }

        const playlistId = uuidv4();

        db.prepare(`
            INSERT INTO playlists (id, user_id, name, type)
            VALUES (?, ?, ?, 'movie_jukebox')
        `).run(playlistId, user.id, name);

        // Add movies if provided
        if (movie_ids && movie_ids.length > 0) {
            const insertMovie = db.prepare(`
                INSERT INTO playlist_movies (playlist_id, movie_id, position)
                VALUES (?, ?, ?)
            `);

            movie_ids.forEach((movieId, index) => {
                const movie = db.prepare('SELECT id FROM movies WHERE id = ?').get(movieId);
                if (movie) {
                    insertMovie.run(playlistId, movieId, index);
                }
            });
        }

        // Return created playlist with movies
        const playlist = db.prepare('SELECT * FROM playlists WHERE id = ?').get(playlistId);
        const movies = db.prepare(`
            SELECT m.*, pm.position
            FROM playlist_movies pm
            JOIN movies m ON m.id = pm.movie_id
            WHERE pm.playlist_id = ?
            ORDER BY pm.position
        `).all(playlistId);

        res.status(201).json({
            ...playlist,
            movies: movies.map(m => ({
                ...m,
                cast: JSON.parse(m.cast || '[]')
            }))
        });
    } catch (error) {
        console.error('Error creating playlist:', error);
        res.status(500).json({ error: 'Failed to create playlist' });
    }
});

// GET /api/playlists/:id - Get playlist details
router.get('/:id', (req, res) => {
    try {
        const playlist = db.prepare('SELECT * FROM playlists WHERE id = ?').get(req.params.id);

        if (!playlist) {
            return res.status(404).json({ error: 'Playlist not found' });
        }

        const movies = db.prepare(`
            SELECT m.*, pm.position,
                (SELECT COUNT(*) FROM tracks WHERE movie_id = m.id) as track_count
            FROM playlist_movies pm
            JOIN movies m ON m.id = pm.movie_id
            WHERE pm.playlist_id = ?
            ORDER BY pm.position
        `).all(req.params.id);

        const totalTracks = movies.reduce((sum, m) => sum + m.track_count, 0);

        res.json({
            ...playlist,
            movie_count: movies.length,
            total_tracks: totalTracks,
            movies: movies.map(m => ({
                id: m.id,
                title: m.title,
                year: m.year,
                language: m.language,
                poster_url: m.poster_url,
                position: m.position,
                track_count: m.track_count,
                cast: JSON.parse(m.cast || '[]')
            }))
        });
    } catch (error) {
        console.error('Error fetching playlist:', error);
        res.status(500).json({ error: 'Failed to fetch playlist' });
    }
});

// PUT /api/playlists/:id - Update playlist (name, movie order)
router.put('/:id', (req, res) => {
    try {
        const playlist = db.prepare('SELECT * FROM playlists WHERE id = ?').get(req.params.id);

        if (!playlist) {
            return res.status(404).json({ error: 'Playlist not found' });
        }

        const { name, movie_ids } = req.body;

        if (name) {
            db.prepare('UPDATE playlists SET name = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?')
                .run(name, req.params.id);
        }

        if (movie_ids) {
            // Clear existing movies
            db.prepare('DELETE FROM playlist_movies WHERE playlist_id = ?').run(req.params.id);

            // Add new movies
            const insertMovie = db.prepare(`
                INSERT INTO playlist_movies (playlist_id, movie_id, position)
                VALUES (?, ?, ?)
            `);

            movie_ids.forEach((movieId, index) => {
                const movie = db.prepare('SELECT id FROM movies WHERE id = ?').get(movieId);
                if (movie) {
                    insertMovie.run(req.params.id, movieId, index);
                }
            });

            db.prepare('UPDATE playlists SET updated_at = CURRENT_TIMESTAMP WHERE id = ?')
                .run(req.params.id);
        }

        // Return updated playlist
        const updatedPlaylist = db.prepare('SELECT * FROM playlists WHERE id = ?').get(req.params.id);
        const movies = db.prepare(`
            SELECT m.*, pm.position
            FROM playlist_movies pm
            JOIN movies m ON m.id = pm.movie_id
            WHERE pm.playlist_id = ?
            ORDER BY pm.position
        `).all(req.params.id);

        res.json({
            ...updatedPlaylist,
            movies: movies.map(m => ({
                ...m,
                cast: JSON.parse(m.cast || '[]')
            }))
        });
    } catch (error) {
        console.error('Error updating playlist:', error);
        res.status(500).json({ error: 'Failed to update playlist' });
    }
});

// POST /api/playlists/:id/movies - Add movie to playlist
router.post('/:id/movies', (req, res) => {
    try {
        const { movie_id } = req.body;

        if (!movie_id) {
            return res.status(400).json({ error: 'movie_id is required' });
        }

        const playlist = db.prepare('SELECT * FROM playlists WHERE id = ?').get(req.params.id);
        if (!playlist) {
            return res.status(404).json({ error: 'Playlist not found' });
        }

        const movie = db.prepare('SELECT id FROM movies WHERE id = ?').get(movie_id);
        if (!movie) {
            return res.status(404).json({ error: 'Movie not found' });
        }

        // Check if already in playlist
        const existing = db.prepare('SELECT * FROM playlist_movies WHERE playlist_id = ? AND movie_id = ?')
            .get(req.params.id, movie_id);
        if (existing) {
            return res.status(400).json({ error: 'Movie already in playlist' });
        }

        // Get next position
        const maxPos = db.prepare('SELECT MAX(position) as max FROM playlist_movies WHERE playlist_id = ?')
            .get(req.params.id);
        const position = (maxPos.max || 0) + 1;

        db.prepare('INSERT INTO playlist_movies (playlist_id, movie_id, position) VALUES (?, ?, ?)')
            .run(req.params.id, movie_id, position);

        db.prepare('UPDATE playlists SET updated_at = CURRENT_TIMESTAMP WHERE id = ?')
            .run(req.params.id);

        res.json({ message: 'Movie added', position });
    } catch (error) {
        console.error('Error adding movie to playlist:', error);
        res.status(500).json({ error: 'Failed to add movie' });
    }
});

// DELETE /api/playlists/:id/movies/:movieId - Remove movie from playlist
router.delete('/:id/movies/:movieId', (req, res) => {
    try {
        const result = db.prepare('DELETE FROM playlist_movies WHERE playlist_id = ? AND movie_id = ?')
            .run(req.params.id, req.params.movieId);

        if (result.changes === 0) {
            return res.status(404).json({ error: 'Movie not in playlist' });
        }

        db.prepare('UPDATE playlists SET updated_at = CURRENT_TIMESTAMP WHERE id = ?')
            .run(req.params.id);

        res.json({ message: 'Movie removed' });
    } catch (error) {
        console.error('Error removing movie from playlist:', error);
        res.status(500).json({ error: 'Failed to remove movie' });
    }
});

// DELETE /api/playlists/:id - Delete playlist
router.delete('/:id', (req, res) => {
    try {
        const result = db.prepare('DELETE FROM playlists WHERE id = ?').run(req.params.id);

        if (result.changes === 0) {
            return res.status(404).json({ error: 'Playlist not found' });
        }

        res.json({ message: 'Playlist deleted' });
    } catch (error) {
        console.error('Error deleting playlist:', error);
        res.status(500).json({ error: 'Failed to delete playlist' });
    }
});

// GET /api/playlists/:id/tracks - Get all tracks across jukebox movies
router.get('/:id/tracks', (req, res) => {
    try {
        const playlist = db.prepare('SELECT * FROM playlists WHERE id = ?').get(req.params.id);

        if (!playlist) {
            return res.status(404).json({ error: 'Playlist not found' });
        }

        const tracks = db.prepare(`
            SELECT 
                t.*,
                m.title as movie_title,
                m.id as movie_id,
                m.poster_url as movie_poster,
                pm.position as movie_position,
                v.source_id,
                v.resolution
            FROM playlist_movies pm
            JOIN movies m ON m.id = pm.movie_id
            JOIN tracks t ON t.movie_id = m.id
            LEFT JOIN videos v ON v.track_id = t.id AND v.is_canonical = 1
            WHERE pm.playlist_id = ?
            ORDER BY pm.position, t.track_index
        `).all(req.params.id);

        res.json(tracks.map(t => ({
            id: t.id,
            title: t.title,
            movie_title: t.movie_title,
            movie_id: t.movie_id,
            movie_poster: t.movie_poster,
            duration_seconds: t.duration_seconds,
            track_index: t.track_index,
            singers: JSON.parse(t.singers || '[]'),
            thumbnail_url: t.thumbnail_url,
            source_id: t.source_id,
            resolution: t.resolution
        })));
    } catch (error) {
        console.error('Error fetching playlist tracks:', error);
        res.status(500).json({ error: 'Failed to fetch tracks' });
    }
});

export default router;
