import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';

export default function SearchBar() {
    const [query, setQuery] = useState('');
    const [results, setResults] = useState([]);
    const [isOpen, setIsOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const searchRef = useRef(null);
    const navigate = useNavigate();

    useEffect(() => {
        const handleClickOutside = (e) => {
            if (searchRef.current && !searchRef.current.contains(e.target)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    useEffect(() => {
        const searchMovies = async () => {
            if (query.trim().length < 2) {
                setResults([]);
                return;
            }

            setLoading(true);
            try {
                const response = await fetch(`/api/search/suggestions?q=${encodeURIComponent(query)}`);
                const data = await response.json();
                setResults(data);
                setIsOpen(true);
            } catch (error) {
                console.error('Search failed:', error);
            } finally {
                setLoading(false);
            }
        };

        const debounce = setTimeout(searchMovies, 300);
        return () => clearTimeout(debounce);
    }, [query]);

    const handleSelect = (movie) => {
        setQuery('');
        setIsOpen(false);
        navigate(`/movie/${movie.id}`);
    };

    return (
        <div className="search-container" ref={searchRef}>
            <span className="search-icon">🔍</span>
            <input
                type="text"
                className="search-input"
                placeholder="Search for movies..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onFocus={() => results.length > 0 && setIsOpen(true)}
            />

            {isOpen && results.length > 0 && (
                <div className="search-results animate-fade-in">
                    {results.map(movie => (
                        <div
                            key={movie.id}
                            className="search-result-item"
                            onClick={() => handleSelect(movie)}
                        >
                            <img
                                src={movie.poster_url || 'https://via.placeholder.com/48x72?text=No+Image'}
                                alt={movie.title}
                                className="search-result-poster"
                            />
                            <div className="search-result-info">
                                <h4>{movie.title}</h4>
                                <span className="search-result-meta">
                                    {movie.year} • {movie.language}
                                </span>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {loading && (
                <div className="search-results">
                    <div className="loading">
                        <div className="spinner"></div>
                    </div>
                </div>
            )}
        </div>
    );
}
