const Track = require('../models/Track');
const Album = require('../models/Album');
const Playlist = require('../models/Playlist');
const User = require('../models/User');
const { checkOwnerOrAdmin } = require('../utils/permissions');

const getTracks = async (req, res) => {
    const pageSize = 8;
    const page = Number(req.query.pageNumber) || 1;

    const keyword = req.query.keyword
        ? {
            $or: [
                { title: { $regex: req.query.keyword, $options: 'i' } },
                { artist: { $regex: req.query.keyword, $options: 'i' } },
            ],
        }
        : {};

    const count = await Track.countDocuments({ ...keyword });
    const tracks = await Track.find({ ...keyword })
        .populate('album', 'title coverUrl')
        .populate('reviews.user', 'username')
        .sort({ createdAt: -1 })
        .limit(pageSize)
        .skip(pageSize * (page - 1));


    res.json({ tracks, page, pages: Math.ceil(count / pageSize) });
};

const getTrackById = async (req, res) => {
    const track = await Track.findById(req.params.id)
        .populate('album', 'title coverUrl')
        .populate('reviews.user', 'username');
    if (track) {
        res.json(track);
    } else {
        res.status(404).json({ message: 'Track not found' });
    }
};

const getPopularTracks = async (req, res) => {
    const popularTracks = await Track.aggregate([
        {
            $addFields: {
                averageRating: { $avg: "$reviews.rating" },
                reviewCount: { $size: "$reviews" }
            }
        },
        { $sort: { averageRating: -1, reviewCount: -1 } },
        { $limit: 10 }
    ]);
    res.json(popularTracks);
};

const getAlbums = async (req, res) => {
    const albums = await Album.find({})
        .populate({
            path: 'tracks',
            populate: {
                path: 'reviews.user',
                select: 'username'
            }
        })
        .populate('reviews.user', 'username')
        .sort({ createdAt: -1 });
    res.json(albums);
};

const getAlbumById = async (req, res) => {
    const album = await Album.findById(req.params.id)
        .populate({
            path: 'tracks',
            populate: {
                path: 'reviews.user',
                select: 'username'
            }
        })
        .populate('reviews.user', 'username');
    if (album) {
        res.json(album);
    } else {
        res.status(404).json({ message: 'Album not found' });
    }
};

const createAlbum = async (req, res) => {
    const { title, artist, description, genre } = req.body;
    let coverUrl = '';
    if (req.file) {
        coverUrl = `http://localhost:5000/${req.file.path.replace(/\\/g, '/')}`;
    }

    const album = new Album({ title, artist, description, genre, coverUrl });
    const createdAlbum = await album.save();
    res.status(201).json(createdAlbum);
};

const deleteAlbum = async (req, res) => {
    const album = await Album.findById(req.params.id);
    if (album) {
        await album.deleteOne();
        res.json({ message: 'Album removed' });
    } else {
        res.status(404).json({ message: 'Album not found' });
    }
};

const addTrackToAlbum = async (req, res) => {
    const album = await Album.findById(req.params.id);
    const { trackId } = req.body;

    if (album) {
        if (!album.tracks.includes(trackId)) {
            album.tracks.push(trackId);
            await album.save();

            const track = await Track.findById(trackId);
            if (track) {
                track.album = album._id;
                await track.save();
            }

            res.json({ message: 'Track added to album' });
        } else {
            res.status(400).json({ message: 'Track already in album' });
        }
    } else {
        res.status(404).json({ message: 'Album not found' });
    }
};

const removeTrackFromAlbum = async (req, res) => {
    const album = await Album.findById(req.params.id);
    const { trackId } = req.params;

    if (album) {
        album.tracks = album.tracks.filter(t => t.toString() !== trackId);
        await album.save();

        const track = await Track.findById(trackId);
        if (track) {
            track.album = null;
            await track.save();
        }

        res.json({ message: 'Track removed from album' });
    } else {
        res.status(404).json({ message: 'Album not found' });
    }
};

const createAlbumReview = async (req, res) => {
    const { rating, comment } = req.body;
    const album = await Album.findById(req.params.id);

    if (album) {
        const review = {
            user: req.user._id,
            rating: Number(rating),
            content: comment,
        };

        album.reviews.push(review);
        album.ratings.push({ user: req.user._id, score: Number(rating) });
        await album.save();

        const newReview = album.reviews[album.reviews.length - 1];
        res.status(201).json({ message: 'Review added', review: newReview });
    } else {
        res.status(404).json({ message: 'Album not found' });
    }
};

const deleteAlbumReview = async (req, res) => {
    const album = await Album.findById(req.params.id);

    if (album) {
        const review = album.reviews.find(
            (r) => r._id.toString() === req.params.reviewId
        );

        if (!review) {
            return res.status(404).json({ message: 'Review not found' });
        }

        if (!checkOwnerOrAdmin(req.user, review, 'user')) {
            return res.status(401).json({ message: 'Not authorized' });
        }

        album.reviews = album.reviews.filter(
            (r) => r._id.toString() !== req.params.reviewId
        );

        await album.save();
        res.json({ message: 'Review removed' });
    } else {
        res.status(404).json({ message: 'Album not found' });
    }
};

const createTrack = async (req, res) => {
    const { title, artist, album, genre } = req.body;

    let coverUrl = '';
    if (req.file) {
        coverUrl = `http://localhost:5000/${req.file.path.replace(/\\/g, '/')}`;
    }

    const track = new Track({ title, artist, album, genre, coverUrl });
    const createdTrack = await track.save();
    res.status(201).json(createdTrack);
};

const createTrackReview = async (req, res) => {
    const { rating, comment } = req.body;
    const track = await Track.findById(req.params.id);

    if (track) {
        const review = {
            user: req.user._id,
            rating: Number(rating),
            content: comment,
        };

        track.reviews.push(review);

        track.ratings.push({ user: req.user._id, score: Number(rating) });
        await track.save();

        const newReview = track.reviews[track.reviews.length - 1];
        res.status(201).json({ message: 'Review added', review: newReview });
    } else {
        res.status(404).json({ message: 'Track not found' });
    }
};

const deleteTrackReview = async (req, res) => {
    const track = await Track.findById(req.params.id);

    if (track) {
        const review = track.reviews.find(
            (r) => r._id.toString() === req.params.reviewId
        );

        if (!review) {
            return res.status(404).json({ message: 'Review not found' });
        }

        if (!checkOwnerOrAdmin(req.user, review, 'user')) {
            return res.status(401).json({ message: 'Not authorized' });
        }

        track.reviews = track.reviews.filter(
            (r) => r._id.toString() !== req.params.reviewId
        );

        await track.save();
        res.json({ message: 'Review removed' });
    } else {
        res.status(404).json({ message: 'Track not found' });
    }
};



const getPlaylists = async (req, res) => {
    const playlists = await Playlist.find({ owner: req.user._id }).populate('tracks');
    res.json(playlists);
};

const createPlaylist = async (req, res) => {
    const { title, isPublic } = req.body;
    const playlist = await Playlist.create({
        title,
        owner: req.user._id,
        isPublic: isPublic !== undefined ? isPublic : true,
    });
    res.status(201).json(playlist);
};

const addToPlaylist = async (req, res) => {
    const playlist = await Playlist.findById(req.params.id);
    const { trackId } = req.body;

    if (playlist) {
        if (!checkOwnerOrAdmin(req.user, playlist, 'owner')) {
            return res.status(401).json({ message: 'Not authorized' });
        }

        if (!playlist.tracks.includes(trackId)) {
            playlist.tracks.push(trackId);
            await playlist.save();
            res.json({ message: 'Track added to playlist' });
        } else {
            res.status(400).json({ message: 'Track already in playlist' });
        }
    } else {
        res.status(404).json({ message: 'Playlist not found' });
    }
};

const deleteTrack = async (req, res) => {
    const track = await Track.findById(req.params.id);

    if (track) {
        await track.deleteOne();
        res.json({ message: 'Track removed' });
    } else {
        res.status(404).json({ message: 'Track not found' });
    }
};

const getPublicPlaylists = async (req, res) => {
    const admins = await User.find({ role: 'admin' }).select('_id');
    const adminIds = admins.map(admin => admin._id);
    const playlists = await Playlist.find({ isPublic: true, owner: { $in: adminIds } })
        .populate('owner', 'username')
        .populate('tracks', 'title artist coverUrl')
        .sort({ createdAt: -1 });
    res.json(playlists);
};

const deletePlaylist = async (req, res) => {
    const playlist = await Playlist.findById(req.params.id);

    if (playlist) {

        if (!checkOwnerOrAdmin(req.user, playlist, 'owner')) {
            return res.status(401).json({ message: 'Not authorized' });
        }
        await playlist.deleteOne();
        res.json({ message: 'Playlist removed' });
    } else {
        res.status(404).json({ message: 'Playlist not found' });
    }
};

const updatePlaylist = async (req, res) => {
    const playlist = await Playlist.findById(req.params.id);

    if (playlist) {

        if (!checkOwnerOrAdmin(req.user, playlist, 'owner')) {
            return res.status(401).json({ message: 'Not authorized' });
        }

        playlist.title = req.body.title || playlist.title;
        playlist.isPublic = req.body.isPublic !== undefined ? req.body.isPublic : playlist.isPublic;

        const updatedPlaylist = await playlist.save();
        res.json(updatedPlaylist);
    } else {
        res.status(404).json({ message: 'Playlist not found' });
    }
};

const removeFromPlaylist = async (req, res) => {
    const playlist = await Playlist.findById(req.params.id);

    if (playlist) {

        if (!checkOwnerOrAdmin(req.user, playlist, 'owner')) {
            return res.status(401).json({ message: 'Not authorized' });
        }

        playlist.tracks = playlist.tracks.filter(
            (id) => id.toString() !== req.params.trackId
        );

        await playlist.save();
        res.json({ message: 'Track removed from playlist' });
    } else {
        res.status(404).json({ message: 'Playlist not found' });
    }
};

const getUserReviews = async (req, res) => {
    const tracks = await Track.find({ 'reviews.user': req.user._id });
    const trackReviews = tracks.flatMap(track => {
        if (!track || !track.reviews) return [];
        const userReviews = track.reviews.filter(r => r && r.user && r.user.toString() === req.user._id.toString());
        return userReviews.map(r => ({
            trackId: track._id,
            trackTitle: track.title || 'Без названия',
            trackArtist: track.artist || 'Неизвестный исполнитель',
            trackCover: track.coverUrl || '',
            rating: r.rating || 0,
            comment: r.content || '',
            createdAt: r.createdAt || new Date(),
            _id: r._id,
            type: 'track'
        }));
    });

    const albums = await Album.find({ 'reviews.user': req.user._id });
    const albumReviews = albums.flatMap(album => {
        if (!album || !album.reviews) return [];
        const userReviews = album.reviews.filter(r => r && r.user && r.user.toString() === req.user._id.toString());
        return userReviews.map(r => ({
            trackId: album._id,
            trackTitle: album.title || 'Без названия',
            trackArtist: album.artist || 'Неизвестный исполнитель',
            trackCover: album.coverUrl || '',
            rating: r.rating || 0,
            comment: r.content || '',
            createdAt: r.createdAt || new Date(),
            _id: r._id,
            type: 'album'
        }));
    });


    const Event = require('../models/Event');
    const events = await Event.find({ 'reviews.user': req.user._id });
    const eventReviews = events.flatMap(event => {
        if (!event || !event.reviews) return [];
        const userReviews = event.reviews.filter(r => r && r.user && r.user.toString() === req.user._id.toString());
        return userReviews.map(r => ({
            trackId: event._id,
            trackTitle: event.title || 'Событие без названия',
            trackArtist: event.location || 'Место проведения не указано',
            trackCover: '',
            rating: r.rating || 0,
            comment: r.content || '',
            createdAt: r.createdAt || new Date(),
            _id: r._id,
            type: 'event'
        }));
    });

    const reviews = [...trackReviews, ...albumReviews, ...eventReviews].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    res.json(reviews);
};

module.exports = { getTracks, getTrackById, getAlbums, getAlbumById, createTrack, createTrackReview, deleteTrackReview, getPlaylists, createPlaylist, addToPlaylist, deleteTrack, getPublicPlaylists, deletePlaylist, createAlbum, deleteAlbum, addTrackToAlbum, createAlbumReview, deleteAlbumReview, removeTrackFromAlbum, getPopularTracks, getUserReviews, updatePlaylist, removeFromPlaylist };
