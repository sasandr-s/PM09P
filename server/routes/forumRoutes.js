const express = require('express');
const router = express.Router();
const {
    getTopics,
    createTopic,
    getTopicWithPosts,
    createPost,
    deletePost,
    deleteTopic,
    getCategories,
    createCategory,
    deleteCategory
} = require('../controllers/forumController');
const { protect, admin } = require('../middleware/authMiddleware');

router.route('/categories')
    .get(getCategories)
    .post(protect, admin, createCategory);

router.route('/categories/:id')
    .delete(protect, admin, deleteCategory);

router.route('/topics').get(getTopics).post(protect, createTopic);
router.route('/topics/:id').get(getTopicWithPosts).delete(protect, deleteTopic);
router.route('/topics/:id/posts').post(protect, createPost);
router.route('/posts/:id').delete(protect, deletePost);

module.exports = router;
