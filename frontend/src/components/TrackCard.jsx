import { usePlayback } from '../context/PlaybackContext';

export default function TrackCard({ track, movieId, movieTitle, index, isPlaying }) {
    const { playTrack, startMovieSession, session } = usePlayback();

    const formatDuration = (seconds) => {
        if (!seconds) return '--:--';
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    const handlePlay = async () => {
        // If we don't have a session for this movie, create one first
        if (!session || session.scope_id !== movieId) {
            await startMovieSession(movieId);
        }

        // Play this specific track
        playTrack({
            ...track,
            movie_title: movieTitle,
            movie_id: movieId,
            source_id: track.video?.source_id
        }, movieId);
    };

    return (
        <div
            className={`track-card ${isPlaying ? 'playing' : ''}`}
            onClick={handlePlay}
        >
            <div className="track-thumbnail">
                <img
                    src={track.thumbnail_url || `https://img.youtube.com/vi/${track.video?.source_id}/mqdefault.jpg`}
                    alt={track.title}
                    onError={(e) => {
                        e.target.src = 'https://via.placeholder.com/120x90?text=🎵';
                    }}
                />
                <div className="track-thumbnail-overlay">
                    <span style={{ fontSize: '1.5rem' }}>
                        {isPlaying ? '⏸' : '▶'}
                    </span>
                </div>
            </div>

            <div className="track-info">
                <div className="track-title">
                    {isPlaying && <span style={{ color: 'var(--color-accent-primary)', marginRight: '8px' }}>♪</span>}
                    {track.title}
                </div>
                <div className="track-artists">
                    {track.singers?.join(', ') || 'Unknown Artist'}
                </div>
            </div>

            <div className="track-tags">
                {track.tags?.slice(0, 2).map(tag => (
                    <span key={tag} className={`tag ${tag}`}>{tag}</span>
                ))}
            </div>

            <div className="track-duration">
                {formatDuration(track.duration_seconds)}
            </div>
        </div>
    );
}
