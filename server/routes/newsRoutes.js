const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const {
    getNews,
    getNewsById,
    createNews,
    deleteNews
} = require('../controllers/newsController');
const { protect, admin } = require('../middleware/authMiddleware');

const storage = multer.diskStorage({
    destination(req, file, cb) {
        cb(null, 'uploads/');
    },
    filename(req, file, cb) {
        cb(null, `${file.fieldname}-${Date.now()}${path.extname(file.originalname)}`);
    }
});

const upload = multer({ storage });

router.route('/')
    .get(getNews)
    .post(protect, admin, upload.single('image'), createNews);

router.route('/:id')
    .get(getNewsById)
    .delete(protect, admin, deleteNews);

module.exports = router;
