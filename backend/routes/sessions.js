import express from 'express';
import db from '../database/db.js';
import { v4 as uuidv4 } from 'uuid';

const router = express.Router();

// Helper: Get all tracks for a session scope
function getSessionTracks(scopeType, scopeId) {
    if (scopeType === 'movie') {
        return db.prepare(`
            SELECT 
                t.*,
                m.title as movie_title,
                m.id as movie_id,
                v.source_id
            FROM tracks t
            JOIN movies m ON m.id = t.movie_id
            LEFT JOIN videos v ON v.track_id = t.id AND v.is_canonical = 1
            WHERE t.movie_id = ?
            ORDER BY t.track_index
        `).all(scopeId);
    } else if (scopeType === 'jukebox') {
        return db.prepare(`
            SELECT 
                t.*,
                m.title as movie_title,
                m.id as movie_id,
                v.source_id,
                pm.position as movie_position
            FROM playlist_movies pm
            JOIN movies m ON m.id = pm.movie_id
            JOIN tracks t ON t.movie_id = m.id
            LEFT JOIN videos v ON v.track_id = t.id AND v.is_canonical = 1
            WHERE pm.playlist_id = ?
            ORDER BY pm.position, t.track_index
        `).all(scopeId);
    }
    return [];
}

// POST /api/sessions - Create a new playback session
router.post('/', (req, res) => {
    try {
        const { scope_type, scope_id, user_id, shuffle_mode = false } = req.body;

        if (!scope_type || !scope_id) {
            return res.status(400).json({ error: 'scope_type and scope_id are required' });
        }

        // Validate scope exists
        if (scope_type === 'movie') {
            const movie = db.prepare('SELECT id FROM movies WHERE id = ?').get(scope_id);
            if (!movie) {
                return res.status(404).json({ error: 'Movie not found' });
            }
        } else if (scope_type === 'jukebox') {
            const playlist = db.prepare('SELECT id FROM playlists WHERE id = ?').get(scope_id);
            if (!playlist) {
                return res.status(404).json({ error: 'Playlist not found' });
            }
        }

        const sessionId = uuidv4();
        const tracks = getSessionTracks(scope_type, scope_id);

        // Generate shuffle order if needed
        let shuffleOrder = null;
        if (shuffle_mode && tracks.length > 0) {
            const indices = tracks.map((_, i) => i);
            for (let i = indices.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [indices[i], indices[j]] = [indices[j], indices[i]];
            }
            shuffleOrder = JSON.stringify(indices);
        }

        db.prepare(`
            INSERT INTO playback_sessions (id, user_id, scope_type, scope_id, current_track_index, is_locked, shuffle_mode, shuffle_order)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `).run(sessionId, user_id || null, scope_type, scope_id, 0, 1, shuffle_mode ? 1 : 0, shuffleOrder);

        const currentTrack = tracks.length > 0 ? tracks[shuffle_mode ? JSON.parse(shuffleOrder)[0] : 0] : null;

        res.status(201).json({
            id: sessionId,
            scope_type,
            scope_id,
            current_track_index: 0,
            is_locked: true,
            shuffle_mode,
            total_tracks: tracks.length,
            current_track: currentTrack ? {
                id: currentTrack.id,
                title: currentTrack.title,
                movie_title: currentTrack.movie_title,
                movie_id: currentTrack.movie_id,
                source_id: currentTrack.source_id,
                duration_seconds: currentTrack.duration_seconds,
                singers: JSON.parse(currentTrack.singers || '[]'),
                thumbnail_url: currentTrack.thumbnail_url
            } : null
        });
    } catch (error) {
        console.error('Error creating session:', error);
        res.status(500).json({ error: 'Failed to create session' });
    }
});

// GET /api/sessions/:id - Get session state
router.get('/:id', (req, res) => {
    try {
        const session = db.prepare('SELECT * FROM playback_sessions WHERE id = ?').get(req.params.id);

        if (!session) {
            return res.status(404).json({ error: 'Session not found' });
        }

        const tracks = getSessionTracks(session.scope_type, session.scope_id);
        const shuffleOrder = session.shuffle_order ? JSON.parse(session.shuffle_order) : null;
        const actualIndex = shuffleOrder ? shuffleOrder[session.current_track_index] : session.current_track_index;
        const currentTrack = tracks[actualIndex] || null;

        res.json({
            id: session.id,
            scope_type: session.scope_type,
            scope_id: session.scope_id,
            current_track_index: session.current_track_index,
            is_locked: Boolean(session.is_locked),
            shuffle_mode: Boolean(session.shuffle_mode),
            total_tracks: tracks.length,
            current_track: currentTrack ? {
                id: currentTrack.id,
                title: currentTrack.title,
                movie_title: currentTrack.movie_title,
                movie_id: currentTrack.movie_id,
                source_id: currentTrack.source_id,
                duration_seconds: currentTrack.duration_seconds,
                singers: JSON.parse(currentTrack.singers || '[]'),
                thumbnail_url: currentTrack.thumbnail_url
            } : null,
            tracks: tracks.map((t, i) => ({
                id: t.id,
                title: t.title,
                movie_title: t.movie_title,
                source_id: t.source_id,
                duration_seconds: t.duration_seconds,
                thumbnail_url: t.thumbnail_url,
                is_current: i === actualIndex
            }))
        });
    } catch (error) {
        console.error('Error getting session:', error);
        res.status(500).json({ error: 'Failed to get session' });
    }
});

// PUT /api/sessions/:id - Update session (current track, shuffle mode)
router.put('/:id', (req, res) => {
    try {
        const session = db.prepare('SELECT * FROM playback_sessions WHERE id = ?').get(req.params.id);

        if (!session) {
            return res.status(404).json({ error: 'Session not found' });
        }

        const { current_track_index, shuffle_mode, is_locked } = req.body;
        const tracks = getSessionTracks(session.scope_type, session.scope_id);

        let updates = [];
        let params = [];

        if (current_track_index !== undefined) {
            if (current_track_index < 0 || current_track_index >= tracks.length) {
                return res.status(400).json({ error: 'Invalid track index' });
            }
            updates.push('current_track_index = ?');
            params.push(current_track_index);
        }

        if (shuffle_mode !== undefined) {
            updates.push('shuffle_mode = ?');
            params.push(shuffle_mode ? 1 : 0);

            if (shuffle_mode && tracks.length > 0) {
                const indices = tracks.map((_, i) => i);
                for (let i = indices.length - 1; i > 0; i--) {
                    const j = Math.floor(Math.random() * (i + 1));
                    [indices[i], indices[j]] = [indices[j], indices[i]];
                }
                updates.push('shuffle_order = ?');
                params.push(JSON.stringify(indices));
            } else {
                updates.push('shuffle_order = NULL');
            }
        }

        if (is_locked !== undefined) {
            updates.push('is_locked = ?');
            params.push(is_locked ? 1 : 0);
        }

        if (updates.length > 0) {
            updates.push('updated_at = CURRENT_TIMESTAMP');
            params.push(req.params.id);
            db.prepare(`UPDATE playback_sessions SET ${updates.join(', ')} WHERE id = ?`).run(...params);
        }

        // Return updated session
        const updatedSession = db.prepare('SELECT * FROM playback_sessions WHERE id = ?').get(req.params.id);
        const shuffleOrder = updatedSession.shuffle_order ? JSON.parse(updatedSession.shuffle_order) : null;
        const actualIndex = shuffleOrder ? shuffleOrder[updatedSession.current_track_index] : updatedSession.current_track_index;
        const currentTrack = tracks[actualIndex] || null;

        res.json({
            id: updatedSession.id,
            scope_type: updatedSession.scope_type,
            scope_id: updatedSession.scope_id,
            current_track_index: updatedSession.current_track_index,
            is_locked: Boolean(updatedSession.is_locked),
            shuffle_mode: Boolean(updatedSession.shuffle_mode),
            total_tracks: tracks.length,
            current_track: currentTrack ? {
                id: currentTrack.id,
                title: currentTrack.title,
                movie_title: currentTrack.movie_title,
                movie_id: currentTrack.movie_id,
                source_id: currentTrack.source_id,
                duration_seconds: currentTrack.duration_seconds,
                singers: JSON.parse(currentTrack.singers || '[]'),
                thumbnail_url: currentTrack.thumbnail_url
            } : null
        });
    } catch (error) {
        console.error('Error updating session:', error);
        res.status(500).json({ error: 'Failed to update session' });
    }
});

// GET /api/sessions/:id/next - Get next track within scope
router.get('/:id/next', (req, res) => {
    try {
        const session = db.prepare('SELECT * FROM playback_sessions WHERE id = ?').get(req.params.id);

        if (!session) {
            return res.status(404).json({ error: 'Session not found' });
        }

        const tracks = getSessionTracks(session.scope_type, session.scope_id);
        const nextIndex = session.current_track_index + 1;

        if (nextIndex >= tracks.length) {
            return res.json({
                has_next: false,
                message: 'End of playlist reached',
                scope_type: session.scope_type
            });
        }

        // Update session
        db.prepare('UPDATE playback_sessions SET current_track_index = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?')
            .run(nextIndex, req.params.id);

        const shuffleOrder = session.shuffle_order ? JSON.parse(session.shuffle_order) : null;
        const actualIndex = shuffleOrder ? shuffleOrder[nextIndex] : nextIndex;
        const nextTrack = tracks[actualIndex];

        res.json({
            has_next: true,
            current_track_index: nextIndex,
            track: {
                id: nextTrack.id,
                title: nextTrack.title,
                movie_title: nextTrack.movie_title,
                movie_id: nextTrack.movie_id,
                source_id: nextTrack.source_id,
                duration_seconds: nextTrack.duration_seconds,
                singers: JSON.parse(nextTrack.singers || '[]'),
                thumbnail_url: nextTrack.thumbnail_url
            }
        });
    } catch (error) {
        console.error('Error getting next track:', error);
        res.status(500).json({ error: 'Failed to get next track' });
    }
});

// GET /api/sessions/:id/previous - Get previous track within scope
router.get('/:id/previous', (req, res) => {
    try {
        const session = db.prepare('SELECT * FROM playback_sessions WHERE id = ?').get(req.params.id);

        if (!session) {
            return res.status(404).json({ error: 'Session not found' });
        }

        const tracks = getSessionTracks(session.scope_type, session.scope_id);
        const prevIndex = session.current_track_index - 1;

        if (prevIndex < 0) {
            return res.json({
                has_previous: false,
                message: 'Start of playlist reached',
                scope_type: session.scope_type
            });
        }

        // Update session
        db.prepare('UPDATE playback_sessions SET current_track_index = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?')
            .run(prevIndex, req.params.id);

        const shuffleOrder = session.shuffle_order ? JSON.parse(session.shuffle_order) : null;
        const actualIndex = shuffleOrder ? shuffleOrder[prevIndex] : prevIndex;
        const prevTrack = tracks[actualIndex];

        res.json({
            has_previous: true,
            current_track_index: prevIndex,
            track: {
                id: prevTrack.id,
                title: prevTrack.title,
                movie_title: prevTrack.movie_title,
                movie_id: prevTrack.movie_id,
                source_id: prevTrack.source_id,
                duration_seconds: prevTrack.duration_seconds,
                singers: JSON.parse(prevTrack.singers || '[]'),
                thumbnail_url: prevTrack.thumbnail_url
            }
        });
    } catch (error) {
        console.error('Error getting previous track:', error);
        res.status(500).json({ error: 'Failed to get previous track' });
    }
});

// DELETE /api/sessions/:id - End session
router.delete('/:id', (req, res) => {
    try {
        const result = db.prepare('DELETE FROM playback_sessions WHERE id = ?').run(req.params.id);

        if (result.changes === 0) {
            return res.status(404).json({ error: 'Session not found' });
        }

        res.json({ message: 'Session ended' });
    } catch (error) {
        console.error('Error ending session:', error);
        res.status(500).json({ error: 'Failed to end session' });
    }
});

export default router;
