const ForumTopic = require('../models/ForumTopic');
const ForumPost = require('../models/ForumPost');
const ForumCategory = require('../models/ForumCategory');
const { checkOwnerOrAdmin } = require('../utils/permissions');

const getTopics = async (req, res) => {
    const topics = await ForumTopic.find({}).populate('author', 'username avatar').sort({ createdAt: -1 });
    res.json(topics);
};

const createTopic = async (req, res) => {
    const { title, description, category } = req.body;

    if (!title || !category) {
        return res.status(400).json({ message: 'Title and category are required' });
    }

    const topic = new ForumTopic({
        title,
        description,
        category,
        author: req.user._id
    });

    const createdTopic = await topic.save();
    const populatedTopic = await ForumTopic.findById(createdTopic._id).populate('author', 'username avatar');
    res.status(201).json(populatedTopic);
};

const getTopicWithPosts = async (req, res) => {
    const topic = await ForumTopic.findById(req.params.id).populate('author', 'username avatar');

    if (topic) {
        const posts = await ForumPost.find({ topic: req.params.id }).populate('author', 'username avatar');
        res.json({ topic, posts });
    } else {
        res.status(404).json({ message: 'Topic not found' });
    }
};

const createPost = async (req, res) => {
    const { content, parentPost } = req.body;
    const topic = await ForumTopic.findById(req.params.id);

    if (topic) {
        const post = new ForumPost({
            content,
            topic: req.params.id,
            author: req.user._id,
            parentPost: parentPost || null
        });

        const createdPost = await post.save();
        const populatedPost = await ForumPost.findById(createdPost._id).populate('author', 'username avatar');

        res.status(201).json(populatedPost);
    } else {
        res.status(404).json({ message: 'Topic not found' });
    }
};

const deletePost = async (req, res) => {
    const post = await ForumPost.findById(req.params.id);

    if (post) {
        if (!checkOwnerOrAdmin(req.user, post, 'author')) {
            return res.status(401).json({ message: 'Not authorized to delete this post' });
        }

        await post.deleteOne();
        res.json({ message: 'Post removed' });
    } else {
        res.status(404).json({ message: 'Post not found' });
    }
};

const deleteTopic = async (req, res) => {
    const topic = await ForumTopic.findById(req.params.id);

    if (topic) {
        if (!checkOwnerOrAdmin(req.user, topic, 'author')) {
            return res.status(401).json({ message: 'Not authorized to delete this topic' });
        }

        await topic.deleteOne();
        await ForumPost.deleteMany({ topic: req.params.id });

        res.json({ message: 'Topic removed' });
    } else {
        res.status(404).json({ message: 'Topic not found' });
    }
};

const getCategories = async (req, res) => {
    const categories = await ForumCategory.find({});
    res.json(categories);
};

const createCategory = async (req, res) => {
    const { name, description } = req.body;
    const category = new ForumCategory({ name, description });
    const createdCategory = await category.save();
    res.status(201).json(createdCategory);
};

const deleteCategory = async (req, res) => {
    const category = await ForumCategory.findById(req.params.id);
    if (category) {
        await category.deleteOne();
        res.json({ message: 'Category removed' });
    } else {
        res.status(404).json({ message: 'Category not found' });
    }
};

module.exports = {
    getTopics,
    createTopic,
    getTopicWithPosts,
    createPost,
    deletePost,
    deleteTopic,
    getCategories,
    createCategory,
    deleteCategory
};
