import express from 'express';
import db from '../database/db.js';

const router = express.Router();

// GET /api/movies - List all movies
router.get('/', (req, res) => {
    try {
        const movies = db.prepare(`
            SELECT 
                m.*,
                COUNT(DISTINCT t.id) as track_count
            FROM movies m
            LEFT JOIN tracks t ON t.movie_id = m.id
            GROUP BY m.id
            ORDER BY m.year DESC
        `).all();

        res.json(movies.map(movie => ({
            ...movie,
            cast: JSON.parse(movie.cast || '[]')
        })));
    } catch (error) {
        console.error('Error fetching movies:', error);
        res.status(500).json({ error: 'Failed to fetch movies' });
    }
});

// GET /api/movies/:id - Get movie with all tracks and videos
router.get('/:id', (req, res) => {
    try {
        const movie = db.prepare('SELECT * FROM movies WHERE id = ?').get(req.params.id);

        if (!movie) {
            return res.status(404).json({ error: 'Movie not found' });
        }

        // Get tracks with their canonical videos and tags
        const tracks = db.prepare(`
            SELECT 
                t.*,
                v.id as video_id,
                v.video_type,
                v.source,
                v.source_id,
                v.resolution,
                v.audio_bitrate,
                v.is_canonical,
                v.quality_score,
                GROUP_CONCAT(DISTINCT tg.name) as tags
            FROM tracks t
            LEFT JOIN videos v ON v.track_id = t.id AND v.is_canonical = 1
            LEFT JOIN track_tags tt ON tt.track_id = t.id
            LEFT JOIN tags tg ON tg.id = tt.tag_id
            WHERE t.movie_id = ?
            GROUP BY t.id
            ORDER BY t.track_index
        `).all(req.params.id);

        res.json({
            ...movie,
            cast: JSON.parse(movie.cast || '[]'),
            tracks: tracks.map(track => ({
                id: track.id,
                title: track.title,
                duration_seconds: track.duration_seconds,
                track_index: track.track_index,
                singers: JSON.parse(track.singers || '[]'),
                composers: JSON.parse(track.composers || '[]'),
                lyricists: JSON.parse(track.lyricists || '[]'),
                thumbnail_url: track.thumbnail_url,
                tags: track.tags ? track.tags.split(',') : [],
                video: track.video_id ? {
                    id: track.video_id,
                    video_type: track.video_type,
                    source: track.source,
                    source_id: track.source_id,
                    resolution: track.resolution,
                    audio_bitrate: track.audio_bitrate,
                    is_canonical: Boolean(track.is_canonical),
                    quality_score: track.quality_score
                } : null
            }))
        });
    } catch (error) {
        console.error('Error fetching movie:', error);
        res.status(500).json({ error: 'Failed to fetch movie' });
    }
});

// GET /api/movies/:id/tracks - Get all tracks for a movie
router.get('/:id/tracks', (req, res) => {
    try {
        const tracks = db.prepare(`
            SELECT 
                t.*,
                v.id as video_id,
                v.source,
                v.source_id,
                v.resolution,
                v.quality_score,
                GROUP_CONCAT(DISTINCT tg.name) as tags
            FROM tracks t
            LEFT JOIN videos v ON v.track_id = t.id AND v.is_canonical = 1
            LEFT JOIN track_tags tt ON tt.track_id = t.id
            LEFT JOIN tags tg ON tg.id = tt.tag_id
            WHERE t.movie_id = ?
            GROUP BY t.id
            ORDER BY t.track_index
        `).all(req.params.id);

        res.json(tracks.map(track => ({
            id: track.id,
            title: track.title,
            duration_seconds: track.duration_seconds,
            track_index: track.track_index,
            singers: JSON.parse(track.singers || '[]'),
            composers: JSON.parse(track.composers || '[]'),
            thumbnail_url: track.thumbnail_url,
            tags: track.tags ? track.tags.split(',') : [],
            video: {
                id: track.video_id,
                source: track.source,
                source_id: track.source_id,
                resolution: track.resolution,
                quality_score: track.quality_score
            }
        })));
    } catch (error) {
        console.error('Error fetching tracks:', error);
        res.status(500).json({ error: 'Failed to fetch tracks' });
    }
});

// GET /api/movies/:id/tracks/by-tag/:tagName - Get tracks filtered by tag
router.get('/:id/tracks/by-tag/:tagName', (req, res) => {
    try {
        const tracks = db.prepare(`
            SELECT 
                t.*,
                v.id as video_id,
                v.source,
                v.source_id,
                v.resolution,
                GROUP_CONCAT(DISTINCT tg.name) as tags
            FROM tracks t
            JOIN track_tags tt ON tt.track_id = t.id
            JOIN tags tg ON tg.id = tt.tag_id
            LEFT JOIN videos v ON v.track_id = t.id AND v.is_canonical = 1
            WHERE t.movie_id = ? AND tg.name = ?
            GROUP BY t.id
            ORDER BY t.track_index
        `).all(req.params.id, req.params.tagName);

        res.json(tracks.map(track => ({
            id: track.id,
            title: track.title,
            duration_seconds: track.duration_seconds,
            track_index: track.track_index,
            singers: JSON.parse(track.singers || '[]'),
            thumbnail_url: track.thumbnail_url,
            tags: track.tags ? track.tags.split(',') : [],
            video: {
                id: track.video_id,
                source: track.source,
                source_id: track.source_id,
                resolution: track.resolution
            }
        })));
    } catch (error) {
        console.error('Error fetching tracks by tag:', error);
        res.status(500).json({ error: 'Failed to fetch tracks' });
    }
});

// GET /api/movies/:id/tags - Get all available tags for a movie
router.get('/:id/tags', (req, res) => {
    try {
        const tags = db.prepare(`
            SELECT DISTINCT tg.name, tg.category, COUNT(tt.track_id) as count
            FROM tags tg
            JOIN track_tags tt ON tt.tag_id = tg.id
            JOIN tracks t ON t.id = tt.track_id
            WHERE t.movie_id = ?
            GROUP BY tg.id
            ORDER BY count DESC
        `).all(req.params.id);

        res.json(tags);
    } catch (error) {
        console.error('Error fetching tags:', error);
        res.status(500).json({ error: 'Failed to fetch tags' });
    }
});

export default router;
