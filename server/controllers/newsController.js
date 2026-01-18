const News = require('../models/News');

const getNews = async (req, res) => {
    const pageSize = 10;
    const page = Number(req.query.pageNumber) || 1;

    const count = await News.countDocuments();
    const news = await News.find({})
        .limit(pageSize)
        .skip(pageSize * (page - 1))
        .sort({ createdAt: -1 });

    res.json({ news, page, pages: Math.ceil(count / pageSize) });
};

const getNewsById = async (req, res) => {
    const news = await News.findById(req.params.id);
    if (news) {
        res.json(news);
    } else {
        res.status(404).json({ message: 'News not found' });
    }
};

const createNews = async (req, res) => {
    const { title, content } = req.body;
    let image = '';
    if (req.file) {
        image = `http://localhost:5000/${req.file.path.replace(/\\/g, '/')}`;
    }

    const news = new News({
        title,
        content,
        image,
        author: req.user._id
    });

    const createdNews = await news.save();
    res.status(201).json(createdNews);
};

const deleteNews = async (req, res) => {
    const news = await News.findById(req.params.id);
    if (news) {
        await news.deleteOne();
        res.json({ message: 'News removed' });
    } else {
        res.status(404).json({ message: 'News not found' });
    }
};

module.exports = {
    getNews,
    getNewsById,
    createNews,
    deleteNews
};
