import { BrowserRouter, Routes, Route, Link, useLocation } from 'react-router-dom';
import { PlaybackProvider } from './context/PlaybackContext';
import HomePage from './components/HomePage';
import MoviePage from './components/MoviePage';
import JukeboxPage from './components/JukeboxPage';
import MiniPlayer from './components/MiniPlayer';
import SearchBar from './components/SearchBar';

function Navbar() {
    const location = useLocation();

    return (
        <nav className="navbar">
            <div className="container navbar-content">
                <Link to="/" className="logo">
                    <span className="logo-icon">🎬</span>
                    CineTunes
                </Link>

                <SearchBar />

                <div className="nav-links">
                    <Link
                        to="/"
                        className={`nav-link ${location.pathname === '/' ? 'active' : ''}`}
                    >
                        Home
                    </Link>
                    <Link
                        to="/jukebox"
                        className={`nav-link ${location.pathname === '/jukebox' ? 'active' : ''}`}
                    >
                        Jukebox
                    </Link>
                </div>
            </div>
        </nav>
    );
}

function AppContent() {
    return (
        <>
            <Navbar />
            <main className="page">
                <Routes>
                    <Route path="/" element={<HomePage />} />
                    <Route path="/movie/:id" element={<MoviePage />} />
                    <Route path="/jukebox" element={<JukeboxPage />} />
                </Routes>
            </main>
            <MiniPlayer />
        </>
    );
}

function App() {
    return (
        <BrowserRouter>
            <PlaybackProvider>
                <AppContent />
            </PlaybackProvider>
        </BrowserRouter>
    );
}

export default App;
