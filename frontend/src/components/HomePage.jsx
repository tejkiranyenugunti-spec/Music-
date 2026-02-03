import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { usePlayback } from '../context/PlaybackContext';

export default function HomePage() {
    const [movies, setMovies] = useState([]);
    const [loading, setLoading] = useState(true);
    const { startMovieSession } = usePlayback();

    useEffect(() => {
        const fetchMovies = async () => {
            try {
                const response = await fetch('/api/movies');
                const data = await response.json();
                setMovies(data);
            } catch (error) {
                console.error('Failed to fetch movies:', error);
            } finally {
                setLoading(false);
            }
        };
        fetchMovies();
    }, []);

    const handlePlayAll = async (e, movieId) => {
        e.preventDefault();
        e.stopPropagation();
        await startMovieSession(movieId);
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
        <div className="container">
            {/* Hero Section */}
            <section className="section" style={{ marginTop: '40px' }}>
                <div style={{
                    textAlign: 'center',
                    marginBottom: '60px',
                    animation: 'slideUp 0.6s ease'
                }}>
                    <h1 style={{
                        fontSize: '3.5rem',
                        marginBottom: '16px',
                        background: 'linear-gradient(135deg, #fff 0%, #e6b800 100%)',
                        WebkitBackgroundClip: 'text',
                        WebkitTextFillColor: 'transparent'
                    }}>
                        Movie Music Videos
                    </h1>
                    <p style={{
                        fontSize: '1.2rem',
                        color: 'var(--color-text-secondary)',
                        maxWidth: '600px',
                        margin: '0 auto'
                    }}>
                        Experience official song videos from your favorite movies.
                        Curated, high-quality, movie-scoped playback.
                    </p>
                </div>
            </section>

            {/* Featured Movies */}
            <section className="section">
                <div className="section-header">
                    <div>
                        <h2 className="section-title">Featured Movies</h2>
                        <p className="section-subtitle">{movies.length} movies with {movies.reduce((sum, m) => sum + m.track_count, 0)} songs</p>
                    </div>
                </div>

                <div className="movies-grid">
                    {movies.map((movie, index) => (
                        <Link
                            key={movie.id}
                            to={`/movie/${movie.id}`}
                            className="card movie-card"
                            style={{ animationDelay: `${index * 0.1}s` }}
                        >
                            <img
                                src={movie.poster_url || 'https://via.placeholder.com/300x450?text=No+Poster'}
                                alt={movie.title}
                                className="movie-card-poster"
                            />
                            <div className="movie-card-overlay">
                                <h3 className="movie-card-title">{movie.title}</h3>
                                <div className="movie-card-meta">
                                    <span>{movie.year}</span>
                                    <span>{movie.track_count} songs</span>
                                </div>
                            </div>
                            <button
                                className="btn btn-primary btn-icon movie-card-play"
                                onClick={(e) => handlePlayAll(e, movie.id)}
                                title="Play all songs"
                            >
                                ▶
                            </button>
                        </Link>
                    ))}
                </div>
            </section>

            {/* Quick Stats */}
            <section className="section" style={{ marginTop: '60px' }}>
                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                    gap: '24px'
                }}>
                    <div style={{
                        background: 'var(--gradient-card)',
                        border: '1px solid var(--glass-border)',
                        borderRadius: 'var(--radius-lg)',
                        padding: '24px',
                        textAlign: 'center'
                    }}>
                        <div style={{ fontSize: '2.5rem', marginBottom: '8px' }}>🎬</div>
                        <div style={{ fontSize: '2rem', fontWeight: '700', color: 'var(--color-accent-primary)' }}>
                            {movies.length}
                        </div>
                        <div style={{ color: 'var(--color-text-secondary)' }}>Movies</div>
                    </div>
                    <div style={{
                        background: 'var(--gradient-card)',
                        border: '1px solid var(--glass-border)',
                        borderRadius: 'var(--radius-lg)',
                        padding: '24px',
                        textAlign: 'center'
                    }}>
                        <div style={{ fontSize: '2.5rem', marginBottom: '8px' }}>🎵</div>
                        <div style={{ fontSize: '2rem', fontWeight: '700', color: 'var(--color-accent-primary)' }}>
                            {movies.reduce((sum, m) => sum + m.track_count, 0)}
                        </div>
                        <div style={{ color: 'var(--color-text-secondary)' }}>Songs</div>
                    </div>
                    <div style={{
                        background: 'var(--gradient-card)',
                        border: '1px solid var(--glass-border)',
                        borderRadius: 'var(--radius-lg)',
                        padding: '24px',
                        textAlign: 'center'
                    }}>
                        <div style={{ fontSize: '2.5rem', marginBottom: '8px' }}>🎥</div>
                        <div style={{ fontSize: '2rem', fontWeight: '700', color: 'var(--color-accent-primary)' }}>
                            HD
                        </div>
                        <div style={{ color: 'var(--color-text-secondary)' }}>Quality</div>
                    </div>
                    <div style={{
                        background: 'var(--gradient-card)',
                        border: '1px solid var(--glass-border)',
                        borderRadius: 'var(--radius-lg)',
                        padding: '24px',
                        textAlign: 'center'
                    }}>
                        <div style={{ fontSize: '2.5rem', marginBottom: '8px' }}>🔒</div>
                        <div style={{ fontSize: '2rem', fontWeight: '700', color: 'var(--color-accent-primary)' }}>
                            Scoped
                        </div>
                        <div style={{ color: 'var(--color-text-secondary)' }}>Playback</div>
                    </div>
                </div>
            </section>
        </div>
    );
}
