const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const { getTracks, getTrackById, getAlbums, getAlbumById, createTrack, createTrackReview, deleteTrackReview, getPlaylists, createPlaylist, addToPlaylist, deleteTrack, getPublicPlaylists, deletePlaylist, createAlbum, deleteAlbum, addTrackToAlbum, createAlbumReview, deleteAlbumReview, removeTrackFromAlbum, getPopularTracks, getUserReviews, updatePlaylist, removeFromPlaylist } = require('../controllers/musicController');
const { protect, admin } = require('../middleware/authMiddleware');

const storage = multer.diskStorage({
    destination(req, file, cb) {
        cb(null, 'uploads/');
    },
    filename(req, file, cb) {
        cb(null, `${file.fieldname}-${Date.now()}${path.extname(file.originalname)}`);
    },
});

const checkFileType = (file, cb) => {
    const filetypes = /jpg|jpeg|png/;
    const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = filetypes.test(file.mimetype);

    if (extname && mimetype) {
        return cb(null, true);
    } else {
        cb('Images only!');
    }
};

const upload = multer({
    storage,
    fileFilter: function (req, file, cb) {
        checkFileType(file, cb);
    },
});

router.route('/tracks').get(getTracks).post(protect, admin, upload.single('coverImage'), createTrack);
router.get('/popular', getPopularTracks);
router.get('/my-reviews', protect, getUserReviews);
router.route('/tracks/:id').get(getTrackById).delete(protect, admin, deleteTrack);
router.route('/tracks/:id/reviews').post(protect, createTrackReview);
router.route('/tracks/:id/reviews/:reviewId').delete(protect, deleteTrackReview);

router.route('/albums').get(getAlbums).post(protect, admin, upload.single('coverImage'), createAlbum);
router.route('/albums/:id').get(getAlbumById).delete(protect, admin, deleteAlbum);
router.route('/albums/:id/tracks').post(protect, admin, addTrackToAlbum);
router.route('/albums/:id/tracks/:trackId').delete(protect, admin, removeTrackFromAlbum);
router.route('/albums/:id/reviews').post(protect, createAlbumReview);
router.route('/albums/:id/reviews/:reviewId').delete(protect, deleteAlbumReview);

router.route('/playlists').get(protect, getPlaylists).post(protect, createPlaylist);
router.get('/playlists/public', getPublicPlaylists);
router.route('/playlists/:id').delete(protect, deletePlaylist).put(protect, updatePlaylist);
router.route('/playlists/:id/tracks').post(protect, addToPlaylist);
router.delete('/playlists/:id/tracks/:trackId', protect, removeFromPlaylist);

module.exports = router;
