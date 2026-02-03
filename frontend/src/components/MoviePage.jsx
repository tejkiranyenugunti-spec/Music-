import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { usePlayback } from '../context/PlaybackContext';
import TrackCard from './TrackCard';

export default function MoviePage() {
    const { id } = useParams();
    const [movie, setMovie] = useState(null);
    const [loading, setLoading] = useState(true);
    const [activeTag, setActiveTag] = useState('all');
    const { startMovieSession, session, currentTrack } = usePlayback();

    useEffect(() => {
        const fetchMovie = async () => {
            setLoading(true);
            try {
                const response = await fetch(`/api/movies/${id}`);
                const data = await response.json();
                setMovie(data);
            } catch (error) {
                console.error('Failed to fetch movie:', error);
            } finally {
                setLoading(false);
            }
        };
        fetchMovie();
    }, [id]);

    const handlePlayAll = async (shuffle = false) => {
        await startMovieSession(id, 0, shuffle);
    };

    const filterTracksByTag = (tracks, tag) => {
        if (tag === 'all') return tracks;
        return tracks.filter(track => track.tags?.includes(tag));
    };

    // Get unique tags from all tracks
    const getUniqueTags = (tracks) => {
        const tags = new Set();
        tracks?.forEach(track => {
            track.tags?.forEach(tag => tags.add(tag));
        });
        return Array.from(tags);
    };

    const formatDuration = (seconds) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    const getTotalDuration = (tracks) => {
        const total = tracks?.reduce((sum, t) => sum + (t.duration_seconds || 0), 0) || 0;
        const mins = Math.floor(total / 60);
        return `${mins} min`;
    };

    if (loading) {
        return (
            <div className="loading" style={{ minHeight: '500px' }}>
                <div className="spinner"></div>
            </div>
        );
    }

    if (!movie) {
        return (
            <div className="container">
                <div className="empty-state">
                    <div className="empty-state-icon">🎬</div>
                    <h3 className="empty-state-title">Movie not found</h3>
                    <p className="empty-state-text">The movie you're looking for doesn't exist.</p>
                </div>
            </div>
        );
    }

    const uniqueTags = getUniqueTags(movie.tracks);
    const filteredTracks = filterTracksByTag(movie.tracks, activeTag);
    const isMovieScope = session?.scope_type === 'movie' && session?.scope_id === id;

    return (
        <div className="animate-fade-in">
            {/* Hero Section */}
            <div className="movie-hero">
                <div className="movie-backdrop">
                    <img
                        src={movie.backdrop_url || movie.poster_url || 'https://via.placeholder.com/1920x1080?text=No+Image'}
                        alt={movie.title}
                    />
                </div>

                <div className="container movie-hero-content">
                    <div className="movie-poster">
                        <img
                            src={movie.poster_url || 'https://via.placeholder.com/300x450?text=No+Poster'}
                            alt={movie.title}
                        />
                    </div>

                    <div className="movie-details">
                        {isMovieScope && (
                            <div className="scope-indicator" style={{ marginBottom: '16px' }}>
                                <span className="icon">🔒</span>
                                Movie-Scoped Playback Active
                            </div>
                        )}

                        <h1 className="movie-title">{movie.title}</h1>

                        <div className="movie-meta">
                            <span className="movie-meta-item">📅 {movie.year}</span>
                            <span className="movie-meta-item">🌐 {movie.language}</span>
                            <span className="movie-meta-item">🎵 {movie.tracks?.length} songs</span>
                            <span className="movie-meta-item">⏱️ {getTotalDuration(movie.tracks)}</span>
                        </div>

                        {movie.description && (
                            <p className="movie-description">{movie.description}</p>
                        )}

                        {movie.cast && movie.cast.length > 0 && (
                            <p style={{ color: 'var(--color-text-secondary)', marginBottom: '24px' }}>
                                <strong>Cast:</strong> {movie.cast.join(', ')}
                            </p>
                        )}

                        <div className="movie-actions">
                            <button
                                className="btn btn-primary"
                                onClick={() => handlePlayAll(false)}
                            >
                                ▶ Play All
                            </button>
                            <button
                                className="btn btn-secondary"
                                onClick={() => handlePlayAll(true)}
                            >
                                🔀 Shuffle
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Track Sections */}
            <div className="container">
                {/* Tag Filter */}
                <section className="section">
                    <div style={{
                        display: 'flex',
                        gap: '12px',
                        flexWrap: 'wrap',
                        marginBottom: '24px'
                    }}>
                        <button
                            className={`btn ${activeTag === 'all' ? 'btn-primary' : 'btn-secondary'}`}
                            onClick={() => setActiveTag('all')}
                            style={{ padding: '8px 20px', fontSize: '0.9rem' }}
                        >
                            All Songs ({movie.tracks?.length})
                        </button>
                        {uniqueTags.map(tag => (
                            <button
                                key={tag}
                                className={`btn ${activeTag === tag ? 'btn-primary' : 'btn-secondary'}`}
                                onClick={() => setActiveTag(tag)}
                                style={{ padding: '8px 20px', fontSize: '0.9rem', textTransform: 'capitalize' }}
                            >
                                {tag} ({filterTracksByTag(movie.tracks, tag).length})
                            </button>
                        ))}
                    </div>

                    {/* Tracks List */}
                    <div className="tracks-list">
                        {filteredTracks.map((track, index) => (
                            <TrackCard
                                key={track.id}
                                track={track}
                                movieId={id}
                                movieTitle={movie.title}
                                index={index + 1}
                                isPlaying={currentTrack?.id === track.id}
                            />
                        ))}
                    </div>

                    {filteredTracks.length === 0 && (
                        <div className="empty-state">
                            <div className="empty-state-icon">🎵</div>
                            <h3 className="empty-state-title">No songs found</h3>
                            <p className="empty-state-text">
                                No songs match the selected filter.
                            </p>
                        </div>
                    )}
                </section>

                {/* Movie Context Note */}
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
                    <span style={{ fontSize: '2rem' }}>🔒</span>
                    <div>
                        <h4 style={{ marginBottom: '4px' }}>Movie-Scoped Playback</h4>
                        <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.9rem' }}>
                            When you play songs from this movie, playback stays within {movie.title}.
                            Next/previous controls will only navigate between songs from this movie.
                        </p>
                    </div>
                </section>
            </div>
        </div>
    );
}
