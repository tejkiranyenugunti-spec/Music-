import { useState, useRef, useEffect } from 'react';
import { usePlayback } from '../context/PlaybackContext';

export default function MiniPlayer() {
    const {
        currentTrack,
        isPlaying,
        session,
        queue,
        togglePlay,
        nextTrack,
        previousTrack,
        toggleShuffle,
        endSession,
        isFullscreen,
        setIsFullscreen,
        showQueue,
        setShowQueue
    } = usePlayback();

    const [progress, setProgress] = useState(0);
    const [currentTime, setCurrentTime] = useState(0);
    const playerRef = useRef(null);
    const youtubePlayerRef = useRef(null);

    // YouTube IFrame API
    useEffect(() => {
        if (!currentTrack?.source_id) return;

        // Load YouTube IFrame API if not loaded
        if (!window.YT) {
            const tag = document.createElement('script');
            tag.src = 'https://www.youtube.com/iframe_api';
            const firstScriptTag = document.getElementsByTagName('script')[0];
            firstScriptTag.parentNode.insertBefore(tag, firstScriptTag);

            window.onYouTubeIframeAPIReady = initPlayer;
        } else {
            initPlayer();
        }

        function initPlayer() {
            if (youtubePlayerRef.current) {
                youtubePlayerRef.current.destroy();
            }

            youtubePlayerRef.current = new window.YT.Player('youtube-player', {
                height: isFullscreen ? '100%' : '0',
                width: isFullscreen ? '100%' : '0',
                videoId: currentTrack.source_id,
                playerVars: {
                    autoplay: 1,
                    controls: isFullscreen ? 1 : 0,
                    modestbranding: 1,
                    rel: 0
                },
                events: {
                    onStateChange: onPlayerStateChange,
                    onReady: onPlayerReady
                }
            });
        }

        return () => {
            if (youtubePlayerRef.current) {
                youtubePlayerRef.current.destroy();
            }
        };
    }, [currentTrack?.source_id]);

    // Sync play state with YouTube player
    useEffect(() => {
        if (youtubePlayerRef.current && youtubePlayerRef.current.getPlayerState) {
            if (isPlaying) {
                youtubePlayerRef.current.playVideo();
            } else {
                youtubePlayerRef.current.pauseVideo();
            }
        }
    }, [isPlaying]);

    const onPlayerReady = (event) => {
        if (isPlaying) {
            event.target.playVideo();
        }
    };

    const onPlayerStateChange = (event) => {
        // When video ends, play next
        if (event.data === window.YT.PlayerState.ENDED) {
            nextTrack();
        }
    };

    // Update progress
    useEffect(() => {
        if (!youtubePlayerRef.current || !isPlaying) return;

        const interval = setInterval(() => {
            if (youtubePlayerRef.current && youtubePlayerRef.current.getCurrentTime) {
                const current = youtubePlayerRef.current.getCurrentTime();
                const duration = youtubePlayerRef.current.getDuration();
                if (duration > 0) {
                    setProgress((current / duration) * 100);
                    setCurrentTime(current);
                }
            }
        }, 1000);

        return () => clearInterval(interval);
    }, [isPlaying, currentTrack]);

    const formatTime = (seconds) => {
        if (!seconds || isNaN(seconds)) return '0:00';
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    if (!currentTrack) return null;

    return (
        <>
            {/* Hidden YouTube Player */}
            <div style={{ position: 'absolute', top: '-9999px', left: '-9999px' }}>
                <div id="youtube-player"></div>
            </div>

            {/* Mini Player */}
            {!isFullscreen && (
                <div className="player-container animate-slide-up">
                    <div className="mini-player-progress">
                        <div
                            className="mini-player-progress-bar"
                            style={{ width: `${progress}%` }}
                        />
                    </div>

                    <div className="mini-player">
                        <img
                            src={currentTrack.thumbnail_url || `https://img.youtube.com/vi/${currentTrack.source_id}/mqdefault.jpg`}
                            alt={currentTrack.title}
                            className="mini-player-thumbnail"
                            onClick={() => setIsFullscreen(true)}
                            style={{ cursor: 'pointer' }}
                            onError={(e) => {
                                e.target.src = 'https://via.placeholder.com/56x42?text=🎵';
                            }}
                        />

                        <div className="mini-player-info" onClick={() => setIsFullscreen(true)} style={{ cursor: 'pointer' }}>
                            <div className="mini-player-title">{currentTrack.title}</div>
                            <div className="mini-player-movie">
                                {currentTrack.movie_title}
                                {session?.is_locked && (
                                    <span style={{ marginLeft: '8px', color: 'var(--color-accent-primary)' }}>
                                        🔒 {session.scope_type === 'movie' ? 'Movie' : 'Jukebox'} Mode
                                    </span>
                                )}
                            </div>
                        </div>

                        <span style={{ color: 'var(--color-text-tertiary)', fontSize: '0.85rem' }}>
                            {formatTime(currentTime)} / {formatTime(currentTrack.duration_seconds)}
                        </span>

                        <div className="mini-player-controls">
                            <button
                                className={`btn btn-ghost btn-icon ${session?.shuffle_mode ? 'active' : ''}`}
                                onClick={toggleShuffle}
                                title="Shuffle"
                                style={{
                                    color: session?.shuffle_mode ? 'var(--color-accent-primary)' : 'inherit',
                                    width: '40px',
                                    height: '40px'
                                }}
                            >
                                🔀
                            </button>

                            <button
                                className="btn btn-ghost btn-icon"
                                onClick={previousTrack}
                                title="Previous"
                                style={{ width: '40px', height: '40px' }}
                            >
                                ⏮
                            </button>

                            <button
                                className="btn btn-primary btn-icon"
                                onClick={togglePlay}
                                title={isPlaying ? 'Pause' : 'Play'}
                            >
                                {isPlaying ? '⏸' : '▶'}
                            </button>

                            <button
                                className="btn btn-ghost btn-icon"
                                onClick={nextTrack}
                                title="Next"
                                style={{ width: '40px', height: '40px' }}
                            >
                                ⏭
                            </button>

                            <button
                                className="btn btn-ghost btn-icon"
                                onClick={() => setShowQueue(!showQueue)}
                                title="Queue"
                                style={{ width: '40px', height: '40px' }}
                            >
                                ☰
                            </button>

                            <button
                                className="btn btn-ghost btn-icon"
                                onClick={endSession}
                                title="End Session"
                                style={{ width: '40px', height: '40px', color: '#f43f5e' }}
                            >
                                ✕
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Fullscreen Player */}
            {isFullscreen && (
                <div className="fullscreen-player">
                    <div className="fullscreen-player-video">
                        <iframe
                            src={`https://www.youtube.com/embed/${currentTrack.source_id}?autoplay=1&rel=0`}
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                            allowFullScreen
                            style={{ border: 0 }}
                        />
                    </div>

                    <div className="fullscreen-player-controls">
                        <div className="fullscreen-player-header">
                            <div className="fullscreen-player-info">
                                <h2>{currentTrack.title}</h2>
                                <p>
                                    {currentTrack.movie_title}
                                    {session?.is_locked && (
                                        <span style={{ marginLeft: '12px' }}>
                                            🔒 {session.scope_type === 'movie' ? 'Movie' : 'Jukebox'} Scoped
                                        </span>
                                    )}
                                </p>
                            </div>
                            <button
                                className="btn btn-secondary"
                                onClick={() => setIsFullscreen(false)}
                            >
                                ↓ Minimize
                            </button>
                        </div>

                        <div className="fullscreen-player-main-controls">
                            <button
                                className={`btn btn-ghost btn-icon ${session?.shuffle_mode ? 'active' : ''}`}
                                onClick={toggleShuffle}
                                style={{ color: session?.shuffle_mode ? 'var(--color-accent-primary)' : 'inherit' }}
                            >
                                🔀
                            </button>
                            <button className="btn btn-ghost btn-icon large" onClick={previousTrack}>
                                ⏮
                            </button>
                            <button className="btn btn-primary btn-icon large" onClick={togglePlay}>
                                {isPlaying ? '⏸' : '▶'}
                            </button>
                            <button className="btn btn-ghost btn-icon large" onClick={nextTrack}>
                                ⏭
                            </button>
                            <button
                                className="btn btn-ghost btn-icon"
                                onClick={() => setShowQueue(!showQueue)}
                            >
                                ☰
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Queue Panel */}
            <div className={`queue-panel ${showQueue ? 'open' : ''}`}>
                <div className="queue-header">
                    <h3>
                        Queue
                        <span style={{
                            fontSize: '0.85rem',
                            fontWeight: 'normal',
                            color: 'var(--color-text-secondary)',
                            marginLeft: '8px'
                        }}>
                            ({queue.length} tracks)
                        </span>
                    </h3>
                    <button className="btn btn-ghost" onClick={() => setShowQueue(false)}>
                        ✕
                    </button>
                </div>

                <div className="queue-list">
                    {session && (
                        <div style={{
                            padding: '12px',
                            marginBottom: '12px',
                            background: 'rgba(230, 184, 0, 0.1)',
                            borderRadius: 'var(--radius-md)',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px'
                        }}>
                            <span>🔒</span>
                            <span style={{ fontSize: '0.9rem' }}>
                                {session.scope_type === 'movie' ? 'Movie' : 'Jukebox'} Scoped Playback
                            </span>
                        </div>
                    )}

                    {queue.map((track, index) => (
                        <div
                            key={track.id}
                            className={`track-card ${track.is_current ? 'playing' : ''}`}
                            style={{ marginBottom: '8px' }}
                        >
                            <img
                                src={track.thumbnail_url || `https://img.youtube.com/vi/${track.source_id}/default.jpg`}
                                alt={track.title}
                                style={{
                                    width: '48px',
                                    height: '36px',
                                    borderRadius: '4px',
                                    objectFit: 'cover'
                                }}
                                onError={(e) => {
                                    e.target.src = 'https://via.placeholder.com/48x36?text=🎵';
                                }}
                            />
                            <div style={{ flex: 1, minWidth: 0 }}>
                                <div style={{
                                    fontWeight: track.is_current ? '600' : '400',
                                    whiteSpace: 'nowrap',
                                    overflow: 'hidden',
                                    textOverflow: 'ellipsis',
                                    fontSize: '0.9rem'
                                }}>
                                    {track.is_current && '♪ '}
                                    {track.title}
                                </div>
                                <div style={{
                                    fontSize: '0.75rem',
                                    color: 'var(--color-text-tertiary)',
                                    whiteSpace: 'nowrap',
                                    overflow: 'hidden',
                                    textOverflow: 'ellipsis'
                                }}>
                                    {track.movie_title}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </>
    );
}
