import { useState, useEffect } from 'react';
import { usePlayback } from '../context/PlaybackContext';

export default function JukeboxPage() {
    const [movies, setMovies] = useState([]);
    const [playlists, setPlaylists] = useState([]);
    const [selectedMovies, setSelectedMovies] = useState([]);
    const [jukeboxName, setJukeboxName] = useState('');
    const [loading, setLoading] = useState(true);
    const [creating, setCreating] = useState(false);
    const { startJukeboxSession } = usePlayback();

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        setLoading(true);
        try {
            const [moviesRes, playlistsRes] = await Promise.all([
                fetch('/api/movies'),
                fetch('/api/playlists?user_id=guest')
            ]);
            const moviesData = await moviesRes.json();
            const playlistsData = await playlistsRes.json();
            setMovies(moviesData);
            setPlaylists(playlistsData);
        } catch (error) {
            console.error('Failed to fetch data:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleAddMovie = (movie) => {
        if (!selectedMovies.find(m => m.id === movie.id)) {
            setSelectedMovies([...selectedMovies, movie]);
        }
    };

    const handleRemoveMovie = (movieId) => {
        setSelectedMovies(selectedMovies.filter(m => m.id !== movieId));
    };

    const handleMoveUp = (index) => {
        if (index === 0) return;
        const newList = [...selectedMovies];
        [newList[index - 1], newList[index]] = [newList[index], newList[index - 1]];
        setSelectedMovies(newList);
    };

    const handleMoveDown = (index) => {
        if (index === selectedMovies.length - 1) return;
        const newList = [...selectedMovies];
        [newList[index], newList[index + 1]] = [newList[index + 1], newList[index]];
        setSelectedMovies(newList);
    };

    const handleCreateJukebox = async () => {
        if (!jukeboxName.trim() || selectedMovies.length === 0) return;

        setCreating(true);
        try {
            const response = await fetch('/api/playlists', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name: jukeboxName,
                    movie_ids: selectedMovies.map(m => m.id),
                    user_id: 'guest'
                })
            });

            if (response.ok) {
                setJukeboxName('');
                setSelectedMovies([]);
                fetchData();
            }
        } catch (error) {
            console.error('Failed to create jukebox:', error);
        } finally {
            setCreating(false);
        }
    };

    const handlePlayJukebox = async (playlistId) => {
        await startJukeboxSession(playlistId);
    };

    const handleDeletePlaylist = async (playlistId) => {
        try {
            await fetch(`/api/playlists/${playlistId}`, { method: 'DELETE' });
            fetchData();
        } catch (error) {
            console.error('Failed to delete playlist:', error);
        }
    };

    const getTotalTracks = () => {
        return selectedMovies.reduce((sum, m) => sum + (m.track_count || 0), 0);
    };

    if (loading) {
        return (
            <div className="container">
                <div className="loading" style={{ minHeight: '400px' }}>
                    <div className="spinner"></div>
                </div>
            </div>
        );
    }

    return (
        <div className="container" style={{ paddingTop: '40px' }}>
            <h1 style={{ marginBottom: '8px' }}>Movie Jukebox</h1>
            <p style={{ color: 'var(--color-text-secondary)', marginBottom: '40px' }}>
                Create multi-movie playlists and enjoy continuous playback across your favorite films.
            </p>

            {/* Jukebox Builder */}
            <section className="jukebox-builder" style={{ marginBottom: '48px' }}>
                <h3 style={{ marginBottom: '20px' }}>Create New Jukebox</h3>

                <input
                    type="text"
                    placeholder="Give your jukebox a name..."
                    value={jukeboxName}
                    onChange={(e) => setJukeboxName(e.target.value)}
                    className="search-input"
                    style={{
                        maxWidth: '400px',
                        marginBottom: '20px',
                        paddingLeft: '16px'
                    }}
                />

                {/* Selected Movies */}
                {selectedMovies.length > 0 && (
                    <div style={{ marginBottom: '20px' }}>
                        <h4 style={{
                            marginBottom: '12px',
                            color: 'var(--color-text-secondary)',
                            fontSize: '0.9rem'
                        }}>
                            Selected Movies ({selectedMovies.length}) • {getTotalTracks()} tracks
                        </h4>
                        <div className="jukebox-movies">
                            {selectedMovies.map((movie, index) => (
                                <div key={movie.id} className="jukebox-movie-item">
                                    <span style={{ color: 'var(--color-text-tertiary)', width: '24px' }}>
                                        {index + 1}
                                    </span>
                                    <img
                                        src={movie.poster_url || 'https://via.placeholder.com/50x75?text=🎬'}
                                        alt={movie.title}
                                        className="jukebox-movie-poster"
                                    />
                                    <div className="jukebox-movie-info">
                                        <h4>{movie.title}</h4>
                                        <span className="jukebox-movie-meta">
                                            {movie.year} • {movie.track_count} songs
                                        </span>
                                    </div>
                                    <div style={{ display: 'flex', gap: '4px' }}>
                                        <button
                                            className="btn btn-ghost"
                                            onClick={() => handleMoveUp(index)}
                                            disabled={index === 0}
                                            style={{ padding: '4px 8px' }}
                                        >
                                            ↑
                                        </button>
                                        <button
                                            className="btn btn-ghost"
                                            onClick={() => handleMoveDown(index)}
                                            disabled={index === selectedMovies.length - 1}
                                            style={{ padding: '4px 8px' }}
                                        >
                                            ↓
                                        </button>
                                    </div>
                                    <button
                                        className="jukebox-movie-remove"
                                        onClick={() => handleRemoveMovie(movie.id)}
                                    >
                                        ✕
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Available Movies */}
                <div>
                    <h4 style={{
                        marginBottom: '12px',
                        color: 'var(--color-text-secondary)',
                        fontSize: '0.9rem'
                    }}>
                        Add Movies
                    </h4>
                    <div style={{
                        display: 'flex',
                        gap: '12px',
                        flexWrap: 'wrap',
                        marginBottom: '20px'
                    }}>
                        {movies
                            .filter(m => !selectedMovies.find(s => s.id === m.id))
                            .map(movie => (
                                <button
                                    key={movie.id}
                                    className="btn btn-secondary"
                                    onClick={() => handleAddMovie(movie)}
                                    style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '8px',
                                        padding: '8px 16px'
                                    }}
                                >
                                    <span>+</span>
                                    {movie.title}
                                </button>
                            ))
                        }
                    </div>
                </div>

                <button
                    className="btn btn-primary"
                    onClick={handleCreateJukebox}
                    disabled={!jukeboxName.trim() || selectedMovies.length === 0 || creating}
                >
                    {creating ? 'Creating...' : `Create Jukebox (${getTotalTracks()} tracks)`}
                </button>
            </section>

            {/* Saved Jukeboxes */}
            <section className="section">
                <h2 className="section-title" style={{ marginBottom: '24px' }}>
                    Your Jukeboxes
                </h2>

                {playlists.length === 0 ? (
                    <div className="empty-state">
                        <div className="empty-state-icon">📻</div>
                        <h3 className="empty-state-title">No jukeboxes yet</h3>
                        <p className="empty-state-text">
                            Create your first movie jukebox above to start enjoying continuous playback.
                        </p>
                    </div>
                ) : (
                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
                        gap: '20px'
                    }}>
                        {playlists.map(playlist => (
                            <div
                                key={playlist.id}
                                className="card"
                                style={{ padding: '20px' }}
                            >
                                <div style={{
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'flex-start',
                                    marginBottom: '16px'
                                }}>
                                    <div>
                                        <h3 style={{ marginBottom: '4px' }}>{playlist.name}</h3>
                                        <p style={{
                                            color: 'var(--color-text-tertiary)',
                                            fontSize: '0.85rem'
                                        }}>
                                            {playlist.movie_count} movies • {playlist.track_count} tracks
                                        </p>
                                    </div>
                                    <button
                                        className="btn btn-ghost"
                                        onClick={() => handleDeletePlaylist(playlist.id)}
                                        style={{ color: '#f43f5e', padding: '4px 8px' }}
                                    >
                                        🗑
                                    </button>
                                </div>

                                <div style={{ display: 'flex', gap: '12px' }}>
                                    <button
                                        className="btn btn-primary"
                                        onClick={() => handlePlayJukebox(playlist.id)}
                                        style={{ flex: 1 }}
                                    >
                                        ▶ Play All
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </section>

            {/* Info Box */}
            <section style={{
                background: 'var(--color-bg-secondary)',
                border: '1px solid var(--glass-border)',
                borderRadius: 'var(--radius-lg)',
                padding: '20px',
                marginTop: '40px',
                display: 'flex',
                alignItems: 'center',
                gap: '16px'
            }}>
                <span style={{ fontSize: '2rem' }}>📻</span>
                <div>
                    <h4 style={{ marginBottom: '4px' }}>Multi-Movie Jukebox</h4>
                    <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.9rem' }}>
                        Jukebox playback respects movie order. Songs play sequentially through each movie
                        in your queue. Use shuffle to mix songs across all selected movies.
                    </p>
                </div>
            </section>
        </div>
    );
}
