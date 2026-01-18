const mongoose = require('mongoose');

const forumPostSchema = new mongoose.Schema({
    content: { type: String, required: true },
    author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    topic: { type: mongoose.Schema.Types.ObjectId, ref: 'ForumTopic', required: true },
    parentPost: { type: mongoose.Schema.Types.ObjectId, ref: 'ForumPost', default: null }
}, { timestamps: true });

module.exports = mongoose.model('ForumPost', forumPostSchema);
