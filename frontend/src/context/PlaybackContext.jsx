import { createContext, useContext, useState, useCallback } from 'react';

const PlaybackContext = createContext(null);

export function PlaybackProvider({ children }) {
    const [session, setSession] = useState(null);
    const [currentTrack, setCurrentTrack] = useState(null);
    const [isPlaying, setIsPlaying] = useState(false);
    const [queue, setQueue] = useState([]);
    const [isFullscreen, setIsFullscreen] = useState(false);
    const [showQueue, setShowQueue] = useState(false);

    // Start a movie session
    const startMovieSession = useCallback(async (movieId, startTrackIndex = 0, shuffle = false) => {
        try {
            const response = await fetch('/api/sessions', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    scope_type: 'movie',
                    scope_id: movieId,
                    shuffle_mode: shuffle
                })
            });
            const data = await response.json();

            // Fetch full session with queue
            const sessionResponse = await fetch(`/api/sessions/${data.id}`);
            const sessionData = await sessionResponse.json();

            setSession(sessionData);
            setCurrentTrack(sessionData.current_track);
            setQueue(sessionData.tracks || []);
            setIsPlaying(true);

            return sessionData;
        } catch (error) {
            console.error('Failed to start movie session:', error);
            return null;
        }
    }, []);

    // Start a jukebox session
    const startJukeboxSession = useCallback(async (playlistId, shuffle = false) => {
        try {
            const response = await fetch('/api/sessions', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    scope_type: 'jukebox',
                    scope_id: playlistId,
                    shuffle_mode: shuffle
                })
            });
            const data = await response.json();

            const sessionResponse = await fetch(`/api/sessions/${data.id}`);
            const sessionData = await sessionResponse.json();

            setSession(sessionData);
            setCurrentTrack(sessionData.current_track);
            setQueue(sessionData.tracks || []);
            setIsPlaying(true);

            return sessionData;
        } catch (error) {
            console.error('Failed to start jukebox session:', error);
            return null;
        }
    }, []);

    // Play a specific track
    const playTrack = useCallback(async (track, movieId) => {
        if (!session || session.scope_id !== movieId) {
            // Need to create a new session
            await startMovieSession(movieId);
        }

        // Find track index in queue
        const trackIndex = queue.findIndex(t => t.id === track.id);
        if (trackIndex >= 0 && session) {
            await fetch(`/api/sessions/${session.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ current_track_index: trackIndex })
            });
        }

        setCurrentTrack(track);
        setIsPlaying(true);
    }, [session, queue, startMovieSession]);

    // Next track (within scope)
    const nextTrack = useCallback(async () => {
        if (!session) return null;

        try {
            const response = await fetch(`/api/sessions/${session.id}/next`);
            const data = await response.json();

            if (data.has_next) {
                setCurrentTrack(data.track);
                setSession(prev => ({ ...prev, current_track_index: data.current_track_index }));
                return data.track;
            } else {
                setIsPlaying(false);
                return null;
            }
        } catch (error) {
            console.error('Failed to get next track:', error);
            return null;
        }
    }, [session]);

    // Previous track (within scope)
    const previousTrack = useCallback(async () => {
        if (!session) return null;

        try {
            const response = await fetch(`/api/sessions/${session.id}/previous`);
            const data = await response.json();

            if (data.has_previous) {
                setCurrentTrack(data.track);
                setSession(prev => ({ ...prev, current_track_index: data.current_track_index }));
                return data.track;
            }
            return null;
        } catch (error) {
            console.error('Failed to get previous track:', error);
            return null;
        }
    }, [session]);

    // Toggle shuffle
    const toggleShuffle = useCallback(async () => {
        if (!session) return;

        const newShuffle = !session.shuffle_mode;
        await fetch(`/api/sessions/${session.id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ shuffle_mode: newShuffle })
        });

        setSession(prev => ({ ...prev, shuffle_mode: newShuffle }));
    }, [session]);

    // End session
    const endSession = useCallback(async () => {
        if (session) {
            await fetch(`/api/sessions/${session.id}`, { method: 'DELETE' });
        }
        setSession(null);
        setCurrentTrack(null);
        setQueue([]);
        setIsPlaying(false);
        setIsFullscreen(false);
    }, [session]);

    // Toggle play/pause
    const togglePlay = useCallback(() => {
        setIsPlaying(prev => !prev);
    }, []);

    const value = {
        session,
        currentTrack,
        isPlaying,
        queue,
        isFullscreen,
        showQueue,
        isLocked: session?.is_locked ?? false,
        scopeType: session?.scope_type ?? null,
        shuffleMode: session?.shuffle_mode ?? false,

        startMovieSession,
        startJukeboxSession,
        playTrack,
        nextTrack,
        previousTrack,
        toggleShuffle,
        togglePlay,
        endSession,
        setIsFullscreen,
        setShowQueue
    };

    return (
        <PlaybackContext.Provider value={value}>
            {children}
        </PlaybackContext.Provider>
    );
}

export function usePlayback() {
    const context = useContext(PlaybackContext);
    if (!context) {
        throw new Error('usePlayback must be used within a PlaybackProvider');
    }
    return context;
}
