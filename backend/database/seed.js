import db, { initializeDatabase } from './db.js';
import { v4 as uuidv4 } from 'uuid';

// Initialize database first
initializeDatabase();

console.log('Seeding database with sample movie music data...');

// Clear existing data
db.exec('DELETE FROM playback_sessions');
db.exec('DELETE FROM playlist_movies');
db.exec('DELETE FROM playlists');
db.exec('DELETE FROM users');
db.exec('DELETE FROM track_tags');
db.exec('DELETE FROM tags');
db.exec('DELETE FROM videos');
db.exec('DELETE FROM tracks');
db.exec('DELETE FROM movies');

// Create tags
const tags = [
    { id: uuidv4(), name: 'romantic', category: 'mood' },
    { id: uuidv4(), name: 'dance', category: 'genre' },
    { id: uuidv4(), name: 'instrumental', category: 'genre' },
    { id: uuidv4(), name: 'emotional', category: 'mood' },
    { id: uuidv4(), name: 'energetic', category: 'tempo' },
    { id: uuidv4(), name: 'devotional', category: 'mood' },
    { id: uuidv4(), name: 'folk', category: 'genre' },
    { id: uuidv4(), name: 'classical', category: 'genre' },
];

const insertTag = db.prepare('INSERT INTO tags (id, name, category) VALUES (?, ?, ?)');
const tagMap = {};
tags.forEach(tag => {
    insertTag.run(tag.id, tag.name, tag.category);
    tagMap[tag.name] = tag.id;
});

// Sample Movies with Real YouTube Video IDs
const movies = [
    {
        id: uuidv4(),
        title: 'Baahubali: The Beginning',
        language: 'Telugu',
        year: 2015,
        director: 'S.S. Rajamouli',
        cast: JSON.stringify(['Prabhas', 'Rana Daggubati', 'Anushka Shetty', 'Tamannaah']),
        poster_url: 'https://image.tmdb.org/t/p/w500/9BAjt8nSSms2pBKm9gGQhCFqvCL.jpg',
        backdrop_url: 'https://image.tmdb.org/t/p/original/xGexTKCJDkl12dTW4YCBDXWb1AD.jpg',
        description: 'In ancient India, an adventurous and daring man becomes involved in a decades-old feud between two warring families.',
        tracks: [
            {
                title: 'Dheevara',
                duration_seconds: 295,
                singers: JSON.stringify(['Ramya Behara', 'Deepu']),
                composers: JSON.stringify(['M.M. Keeravani']),
                lyricists: JSON.stringify(['Rakendu Mouli']),
                youtube_id: 'nDAqFqLJt_8',
                tags: ['energetic', 'folk'],
                thumbnail: 'https://i.ytimg.com/vi/nDAqFqLJt_8/maxresdefault.jpg'
            },
            {
                title: 'Pacha Bottasi',
                duration_seconds: 312,
                singers: JSON.stringify(['M.M. Keeravani', 'Mounima']),
                composers: JSON.stringify(['M.M. Keeravani']),
                lyricists: JSON.stringify(['Ramajogayya Sastry']),
                youtube_id: 'UAXjGNTgVjY',
                tags: ['romantic'],
                thumbnail: 'https://i.ytimg.com/vi/UAXjGNTgVjY/maxresdefault.jpg'
            },
            {
                title: 'Manohari',
                duration_seconds: 267,
                singers: JSON.stringify(['Mohana Bhogaraju', 'Revanth']),
                composers: JSON.stringify(['M.M. Keeravani']),
                lyricists: JSON.stringify(['Ramajogayya Sastry']),
                youtube_id: '6pC9McFX7J0',
                tags: ['dance', 'romantic'],
                thumbnail: 'https://i.ytimg.com/vi/6pC9McFX7J0/maxresdefault.jpg'
            },
            {
                title: 'Sivuni Aana',
                duration_seconds: 345,
                singers: JSON.stringify(['S.P. Balasubrahmanyam']),
                composers: JSON.stringify(['M.M. Keeravani']),
                lyricists: JSON.stringify(['Ramajogayya Sastry']),
                youtube_id: 'OdE9LfV8TDE',
                tags: ['devotional', 'emotional'],
                thumbnail: 'https://i.ytimg.com/vi/OdE9LfV8TDE/maxresdefault.jpg'
            }
        ]
    },
    {
        id: uuidv4(),
        title: 'Baahubali 2: The Conclusion',
        language: 'Telugu',
        year: 2017,
        director: 'S.S. Rajamouli',
        cast: JSON.stringify(['Prabhas', 'Rana Daggubati', 'Anushka Shetty', 'Sathyaraj']),
        poster_url: 'https://image.tmdb.org/t/p/w500/gn3ckJEy2PZmWu3k7TRRTJZX8jm.jpg',
        backdrop_url: 'https://image.tmdb.org/t/p/original/qe1f3svzknq3ZEuUe3IUfPuJPOI.jpg',
        description: 'When Shiva, the son of Bahubali, learns about his heritage, he begins to look for answers.',
        tracks: [
            {
                title: 'Saahore Baahubali',
                duration_seconds: 289,
                singers: JSON.stringify(['Daler Mehndi', 'Ramya Behara']),
                composers: JSON.stringify(['M.M. Keeravani']),
                lyricists: JSON.stringify(['Manoj Muntashir']),
                youtube_id: 'XC0C-VRl4L4',
                tags: ['energetic', 'dance'],
                thumbnail: 'https://i.ytimg.com/vi/XC0C-VRl4L4/maxresdefault.jpg'
            },
            {
                title: 'Hamsa Naava',
                duration_seconds: 278,
                singers: JSON.stringify(['Sony', 'Deepu']),
                composers: JSON.stringify(['M.M. Keeravani']),
                lyricists: JSON.stringify(['Ramajogayya Sastry']),
                youtube_id: 'P8w7U7ciEqE',
                tags: ['romantic', 'classical'],
                thumbnail: 'https://i.ytimg.com/vi/P8w7U7ciEqE/maxresdefault.jpg'
            },
            {
                title: 'Dandaalayyaa',
                duration_seconds: 320,
                singers: JSON.stringify(['Kaala Bhairava', 'Deepu']),
                composers: JSON.stringify(['M.M. Keeravani']),
                lyricists: JSON.stringify(['Ramajogayya Sastry']),
                youtube_id: 'tbeGqXI1_Zs',
                tags: ['emotional', 'devotional'],
                thumbnail: 'https://i.ytimg.com/vi/tbeGqXI1_Zs/maxresdefault.jpg'
            },
            {
                title: 'Kanna Nidurinchara',
                duration_seconds: 298,
                singers: JSON.stringify(['M.M. Keeravani']),
                composers: JSON.stringify(['M.M. Keeravani']),
                lyricists: JSON.stringify(['Ramajogayya Sastry']),
                youtube_id: 'y-fXz5r8NxE',
                tags: ['emotional', 'romantic'],
                thumbnail: 'https://i.ytimg.com/vi/y-fXz5r8NxE/maxresdefault.jpg'
            }
        ]
    },
    {
        id: uuidv4(),
        title: 'RRR',
        language: 'Telugu',
        year: 2022,
        director: 'S.S. Rajamouli',
        cast: JSON.stringify(['N.T. Rama Rao Jr.', 'Ram Charan', 'Alia Bhatt', 'Ajay Devgn']),
        poster_url: 'https://image.tmdb.org/t/p/w500/nEufeZlyAOLqO2brrs0yeF1lgXO.jpg',
        backdrop_url: 'https://image.tmdb.org/t/p/original/7MMfBsdHUUKT5bLI43OEpjON0U.jpg',
        description: 'A fictitious story about two legendary revolutionaries and their journey away from home before they began fighting for their country.',
        tracks: [
            {
                title: 'Naatu Naatu',
                duration_seconds: 256,
                singers: JSON.stringify(['Rahul Sipligunj', 'Kaala Bhairava']),
                composers: JSON.stringify(['M.M. Keeravani']),
                lyricists: JSON.stringify(['Chandrabose']),
                youtube_id: 'OsU0CGZoV8E',
                tags: ['dance', 'energetic'],
                thumbnail: 'https://i.ytimg.com/vi/OsU0CGZoV8E/maxresdefault.jpg'
            },
            {
                title: 'Komuram Bheemudo',
                duration_seconds: 301,
                singers: JSON.stringify(['Kaala Bhairava']),
                composers: JSON.stringify(['M.M. Keeravani']),
                lyricists: JSON.stringify(['M.M. Keeravani']),
                youtube_id: 'BKPZ1GF7Nt8',
                tags: ['emotional', 'folk'],
                thumbnail: 'https://i.ytimg.com/vi/BKPZ1GF7Nt8/maxresdefault.jpg'
            },
            {
                title: 'Dosti',
                duration_seconds: 285,
                singers: JSON.stringify(['Amit Trivedi', 'Maragadhamani']),
                composers: JSON.stringify(['M.M. Keeravani']),
                lyricists: JSON.stringify(['Sirivennela']),
                youtube_id: 'zI9VSvxY3Ho',
                tags: ['emotional'],
                thumbnail: 'https://i.ytimg.com/vi/zI9VSvxY3Ho/maxresdefault.jpg'
            },
            {
                title: 'Sholay',
                duration_seconds: 198,
                singers: JSON.stringify(['M.M. Keeravani']),
                composers: JSON.stringify(['M.M. Keeravani']),
                lyricists: JSON.stringify(['Chandrabose']),
                youtube_id: 'N39hqm6yJzY',
                tags: ['instrumental', 'energetic'],
                thumbnail: 'https://i.ytimg.com/vi/N39hqm6yJzY/maxresdefault.jpg'
            },
            {
                title: 'Etthara Jenda',
                duration_seconds: 267,
                singers: JSON.stringify(['Anirudh Ravichander', 'Maragadhamani']),
                composers: JSON.stringify(['M.M. Keeravani']),
                lyricists: JSON.stringify(['Chandrabose']),
                youtube_id: 'M3f_K_RwOVE',
                tags: ['energetic', 'folk'],
                thumbnail: 'https://i.ytimg.com/vi/M3f_K_RwOVE/maxresdefault.jpg'
            }
        ]
    },
    {
        id: uuidv4(),
        title: 'KGF: Chapter 1',
        language: 'Kannada',
        year: 2018,
        director: 'Prashanth Neel',
        cast: JSON.stringify(['Yash', 'Srinidhi Shetty', 'Ramachandra Raju', 'Anant Nag']),
        poster_url: 'https://image.tmdb.org/t/p/w500/zQFjMmE3K9AX5F2e5dxsAraKlBo.jpg',
        backdrop_url: 'https://image.tmdb.org/t/p/original/pAMWrGByQRWnfMCT9rPEuvEckB1.jpg',
        description: 'In the 1970s, a gangster goes undercover as a slave to assassinate the owner of a notorious gold mine.',
        tracks: [
            {
                title: 'Gali Gali',
                duration_seconds: 223,
                singers: JSON.stringify(['Neha Kakkar', 'Tanishk Bagchi']),
                composers: JSON.stringify(['Tanishk Bagchi']),
                lyricists: JSON.stringify(['Rashmi Virag']),
                youtube_id: 'Ex_-EvtKp6Q',
                tags: ['dance', 'romantic'],
                thumbnail: 'https://i.ytimg.com/vi/Ex_-EvtKp6Q/maxresdefault.jpg'
            },
            {
                title: 'Salaam Rocky Bhai',
                duration_seconds: 241,
                singers: JSON.stringify(['Ananya Bhat']),
                composers: JSON.stringify(['Ravi Basrur']),
                lyricists: JSON.stringify(['Chethan Kumar']),
                youtube_id: 'ks-5oQp8Qa0',
                tags: ['energetic'],
                thumbnail: 'https://i.ytimg.com/vi/ks-5oQp8Qa0/maxresdefault.jpg'
            },
            {
                title: 'Dheera Dheera',
                duration_seconds: 287,
                singers: JSON.stringify(['Ananya Bhat', 'Vijay Prakash']),
                composers: JSON.stringify(['Ravi Basrur']),
                lyricists: JSON.stringify(['Chethan Kumar']),
                youtube_id: 'bm_3VjdYnBI',
                tags: ['energetic', 'folk'],
                thumbnail: 'https://i.ytimg.com/vi/bm_3VjdYnBI/maxresdefault.jpg'
            }
        ]
    },
    {
        id: uuidv4(),
        title: 'KGF: Chapter 2',
        language: 'Kannada',
        year: 2022,
        director: 'Prashanth Neel',
        cast: JSON.stringify(['Yash', 'Sanjay Dutt', 'Raveena Tandon', 'Srinidhi Shetty']),
        poster_url: 'https://image.tmdb.org/t/p/w500/5PVyF5FPXS8M6tCEiKPO5p5ZAvT.jpg',
        backdrop_url: 'https://image.tmdb.org/t/p/original/jsoz1HlxczSuTx0mDl2h0lxy36l.jpg',
        description: 'The blood-soaked land of Kolar Gold Fields has a new overlord now - Rocky, whose name strikes fear in the hearts of his foes.',
        tracks: [
            {
                title: 'Toofan',
                duration_seconds: 234,
                singers: JSON.stringify(['Brijesh Shandilya']),
                composers: JSON.stringify(['Ravi Basrur']),
                lyricists: JSON.stringify(['Chethan Kumar']),
                youtube_id: 'XZXQOz5t5Iw',
                tags: ['energetic'],
                thumbnail: 'https://i.ytimg.com/vi/XZXQOz5t5Iw/maxresdefault.jpg'
            },
            {
                title: 'Sulthan',
                duration_seconds: 276,
                singers: JSON.stringify(['Brijesh Shandilya', 'Arunraja']),
                composers: JSON.stringify(['Ravi Basrur']),
                lyricists: JSON.stringify(['Chethan Kumar']),
                youtube_id: 'R5MeS0eMi7A',
                tags: ['energetic', 'dance'],
                thumbnail: 'https://i.ytimg.com/vi/R5MeS0eMi7A/maxresdefault.jpg'
            },
            {
                title: 'Mehabooba',
                duration_seconds: 298,
                singers: JSON.stringify(['Ananya Bhat']),
                composers: JSON.stringify(['Ravi Basrur']),
                lyricists: JSON.stringify(['Chethan Kumar']),
                youtube_id: 'q2uLvXBxJb0',
                tags: ['romantic', 'dance'],
                thumbnail: 'https://i.ytimg.com/vi/q2uLvXBxJb0/maxresdefault.jpg'
            }
        ]
    },
    {
        id: uuidv4(),
        title: 'Pushpa: The Rise',
        language: 'Telugu',
        year: 2021,
        director: 'Sukumar',
        cast: JSON.stringify(['Allu Arjun', 'Rashmika Mandanna', 'Fahadh Faasil']),
        poster_url: 'https://image.tmdb.org/t/p/w500/sdBhMkvHpKxnOgdVSBuRv8lBmKQ.jpg',
        backdrop_url: 'https://image.tmdb.org/t/p/original/x9t0T5qD8QBknFaLlxZYBd0mIDW.jpg',
        description: 'A laborer rises through the ranks of a red sandalwood smuggling syndicate.',
        tracks: [
            {
                title: 'Oo Antava',
                duration_seconds: 234,
                singers: JSON.stringify(['Indravathi Chauhan']),
                composers: JSON.stringify(['Devi Sri Prasad']),
                lyricists: JSON.stringify(['Chandrabose']),
                youtube_id: 'rWKB946mKhc',
                tags: ['dance', 'energetic'],
                thumbnail: 'https://i.ytimg.com/vi/rWKB946mKhc/maxresdefault.jpg'
            },
            {
                title: 'Srivalli',
                duration_seconds: 287,
                singers: JSON.stringify(['Sid Sriram']),
                composers: JSON.stringify(['Devi Sri Prasad']),
                lyricists: JSON.stringify(['Chandrabose']),
                youtube_id: 'kpQv-5EKLbk',
                tags: ['romantic'],
                thumbnail: 'https://i.ytimg.com/vi/kpQv-5EKLbk/maxresdefault.jpg'
            },
            {
                title: 'Sami Sami',
                duration_seconds: 256,
                singers: JSON.stringify(['Mounika Yadav']),
                composers: JSON.stringify(['Devi Sri Prasad']),
                lyricists: JSON.stringify(['Chandrabose']),
                youtube_id: '27RMf0MmXAo',
                tags: ['dance', 'folk'],
                thumbnail: 'https://i.ytimg.com/vi/27RMf0MmXAo/maxresdefault.jpg'
            },
            {
                title: 'Daakko Daakko Meka',
                duration_seconds: 245,
                singers: JSON.stringify(['Sivam']),
                composers: JSON.stringify(['Devi Sri Prasad']),
                lyricists: JSON.stringify(['Chandrabose']),
                youtube_id: 'qGD2JYt1Lbs',
                tags: ['energetic', 'folk'],
                thumbnail: 'https://i.ytimg.com/vi/qGD2JYt1Lbs/maxresdefault.jpg'
            }
        ]
    }
];

// Insert movies, tracks, and videos
const insertMovie = db.prepare(`
    INSERT INTO movies (id, title, language, year, director, cast, poster_url, backdrop_url, description)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
`);

const insertTrack = db.prepare(`
    INSERT INTO tracks (id, movie_id, title, duration_seconds, track_index, singers, composers, lyricists, thumbnail_url)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
`);

const insertVideo = db.prepare(`
    INSERT INTO videos (id, track_id, video_type, source, source_id, resolution, audio_bitrate, is_canonical, quality_score)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
`);

const insertTrackTag = db.prepare('INSERT INTO track_tags (track_id, tag_id) VALUES (?, ?)');

movies.forEach(movie => {
    insertMovie.run(
        movie.id,
        movie.title,
        movie.language,
        movie.year,
        movie.director,
        movie.cast,
        movie.poster_url,
        movie.backdrop_url,
        movie.description
    );

    movie.tracks.forEach((track, index) => {
        const trackId = uuidv4();
        insertTrack.run(
            trackId,
            movie.id,
            track.title,
            track.duration_seconds,
            index + 1,
            track.singers,
            track.composers,
            track.lyricists,
            track.thumbnail
        );

        // Insert canonical video
        const videoId = uuidv4();
        insertVideo.run(
            videoId,
            trackId,
            'official',
            'youtube',
            track.youtube_id,
            1080,
            320,
            1,
            0.95
        );

        // Insert track tags
        track.tags.forEach(tagName => {
            if (tagMap[tagName]) {
                insertTrackTag.run(trackId, tagMap[tagName]);
            }
        });
    });
});

// Create a default user
const defaultUserId = uuidv4();
db.prepare('INSERT INTO users (id, username) VALUES (?, ?)').run(defaultUserId, 'guest');

console.log(`✅ Seeded ${movies.length} movies with their tracks and videos`);
console.log(`✅ Seeded ${tags.length} tags`);
console.log('✅ Created default guest user');
console.log('Database seeding complete!');
