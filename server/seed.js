const mongoose = require('mongoose');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const User = require('./models/User');
const Track = require('./models/Track');
const Album = require('./models/Album');
const Event = require('./models/Event');
const ForumTopic = require('./models/ForumTopic');
const Playlist = require('./models/Playlist');

dotenv.config();

const seedData = async () => {
    try {
        await connectDB();
        await User.deleteMany();
        await Track.deleteMany();
        await Album.deleteMany();
        await Event.deleteMany();
        await ForumTopic.deleteMany();
        await Playlist.deleteMany();

        console.log('Database cleared!');


        const admin = await User.create({
            username: 'admin',
            email: 'admin@example.com',
            password: 'password123',
            role: 'admin'
        });
        console.log('Admin user created: admin@example.com / password123');

        const user1 = await User.create({
            username: 'ivan',
            email: 'ivan@test.com',
            password: 'password123',
            role: 'user'
        });

        const user2 = await User.create({
            username: 'elena',
            email: 'elena@test.com',
            password: 'password123',
            role: 'user'
        });
        console.log('Test users created: ivan@test.com, elena@test.com');

        const album = await Album.create({
            title: 'Night Drive',
            artist: 'SynthWave Collective',
            coverUrl: 'https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?w=500&h=500&fit=crop',
            genre: 'Retrowave',
            releaseDate: new Date()
        });

        const tracks = await Track.create([
            { title: 'Neon Sunset', artist: 'SynthWave Collective', album: album._id, duration: 245, genre: 'Retrowave', coverUrl: album.coverUrl },
            { title: 'Midnight City Lights', artist: 'SynthWave Collective', album: album._id, duration: 210, genre: 'Retrowave', coverUrl: album.coverUrl },
            { title: 'Digital Dreams', artist: 'SynthWave Collective', album: album._id, duration: 180, genre: 'Retrowave', coverUrl: album.coverUrl }
        ]);

        album.tracks = tracks.map(t => t._id);
        await album.save();
        console.log('Music data seeded!');

        await ForumTopic.create([
            { title: 'Лучший альбом 2025?', category: 'Обсуждение', author: user1._id },
            { title: 'Советы по сведению звука', category: 'Советы', author: user2._id }
        ]);
        console.log('Forum topics seeded!');

        await Event.create([
            {
                title: 'Summer Electronic Fest',
                description: 'Главное событие лета для любителей электроники.',
                date: new Date('2026-07-20'),
                location: 'Москва',
                venue: 'Stadium Live',
                attendees: [user1._id, user2._id]
            },
            {
                title: 'Jazz Evening',
                description: 'Уютный вечер джаза в самом сердце города.',
                date: new Date('2026-08-15'),
                location: 'Санкт-Петербург',
                venue: 'The Red Lion Club',
                attendees: [user1._id]
            }
        ]);
        console.log('Events seeded!');

        console.log('DONE!');
        process.exit();
    } catch (error) {
        console.error(`Error with seeding: ${error.message}`);
        process.exit(1);
    }
};

seedData();
