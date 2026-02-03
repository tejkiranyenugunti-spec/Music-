import express from 'express';
import cors from 'cors';
import moviesRouter from './routes/movies.js';
import searchRouter from './routes/search.js';
import sessionsRouter from './routes/sessions.js';
import playlistsRouter from './routes/playlists.js';

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Request logging
app.use((req, res, next) => {
    console.log(`${new Date().toISOString()} ${req.method} ${req.path}`);
    next();
});

// Health check
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// API Routes
app.use('/api/movies', moviesRouter);
app.use('/api/search', searchRouter);
app.use('/api/sessions', sessionsRouter);
app.use('/api/playlists', playlistsRouter);

// Error handling middleware
app.use((err, req, res, next) => {
    console.error('Error:', err);
    res.status(500).json({ error: 'Internal server error', message: err.message });
});

// 404 handler
app.use((req, res) => {
    res.status(404).json({ error: 'Not found' });
});

app.listen(PORT, () => {
    console.log(`🎬 Movie Music Video Player API running on http://localhost:${PORT}`);
    console.log(`📡 Health check: http://localhost:${PORT}/api/health`);
});
