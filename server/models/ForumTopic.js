const mongoose = require('mongoose');

const forumTopicSchema = new mongoose.Schema({
    title: { type: String, required: true },
    description: { type: String },
    category: { type: String, required: true },
    author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    posts: [{ type: mongoose.Schema.Types.ObjectId, ref: 'ForumPost' }]
}, { timestamps: true });

module.exports = mongoose.model('ForumTopic', forumTopicSchema);
