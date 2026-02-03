import express from 'express';
import db from '../database/db.js';

const router = express.Router();

// GET /api/search?q=<query> - Search movies by title
// Returns curated, official song videos only
router.get('/', (req, res) => {
    try {
        const query = req.query.q || '';

        if (!query.trim()) {
            return res.json([]);
        }

        // Search movies by title (case-insensitive, partial match)
        const movies = db.prepare(`
            SELECT 
                m.*,
                COUNT(DISTINCT t.id) as track_count
            FROM movies m
            LEFT JOIN tracks t ON t.movie_id = m.id
            WHERE m.title LIKE ?
            GROUP BY m.id
            ORDER BY 
                CASE 
                    WHEN m.title LIKE ? THEN 1
                    WHEN m.title LIKE ? THEN 2
                    ELSE 3
                END,
                m.year DESC
        `).all(`%${query}%`, `${query}%`, `%${query}%`);

        // For each movie, get curated tracks with official videos only
        const results = movies.map(movie => {
            const tracks = db.prepare(`
                SELECT 
                    t.*,
                    v.id as video_id,
                    v.video_type,
                    v.source,
                    v.source_id,
                    v.resolution,
                    v.audio_bitrate,
                    v.quality_score,
                    GROUP_CONCAT(DISTINCT tg.name) as tags
                FROM tracks t
                INNER JOIN videos v ON v.track_id = t.id
                LEFT JOIN track_tags tt ON tt.track_id = t.id
                LEFT JOIN tags tg ON tg.id = tt.tag_id
                WHERE t.movie_id = ?
                    AND v.is_canonical = 1
                    AND v.video_type = 'official'
                    AND v.quality_score >= 0.7
                GROUP BY t.id
                ORDER BY v.quality_score DESC, t.track_index
            `).all(movie.id);

            return {
                ...movie,
                cast: JSON.parse(movie.cast || '[]'),
                tracks: tracks.map(track => ({
                    id: track.id,
                    title: track.title,
                    duration_seconds: track.duration_seconds,
                    track_index: track.track_index,
                    singers: JSON.parse(track.singers || '[]'),
                    thumbnail_url: track.thumbnail_url,
                    tags: track.tags ? track.tags.split(',') : [],
                    video: {
                        id: track.video_id,
                        video_type: track.video_type,
                        source: track.source,
                        source_id: track.source_id,
                        resolution: track.resolution,
                        audio_bitrate: track.audio_bitrate,
                        quality_score: track.quality_score
                    }
                }))
            };
        });

        res.json(results);
    } catch (error) {
        console.error('Error searching:', error);
        res.status(500).json({ error: 'Search failed' });
    }
});

// GET /api/search/suggestions?q=<query> - Get search suggestions
router.get('/suggestions', (req, res) => {
    try {
        const query = req.query.q || '';

        if (!query.trim() || query.length < 2) {
            return res.json([]);
        }

        const suggestions = db.prepare(`
            SELECT id, title, year, language, poster_url
            FROM movies
            WHERE title LIKE ?
            ORDER BY 
                CASE WHEN title LIKE ? THEN 1 ELSE 2 END,
                year DESC
            LIMIT 5
        `).all(`%${query}%`, `${query}%`);

        res.json(suggestions);
    } catch (error) {
        console.error('Error getting suggestions:', error);
        res.status(500).json({ error: 'Failed to get suggestions' });
    }
});

export default router;
