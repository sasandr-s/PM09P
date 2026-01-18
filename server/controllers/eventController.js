const Event = require('../models/Event');
const { checkOwnerOrAdmin } = require('../utils/permissions');

const getEvents = async (req, res) => {
    const events = await Event.find({});
    res.json(events);
};


const getEventById = async (req, res) => {
    const event = await Event.findById(req.params.id).populate('reviews.user', 'username email');
    if (event) {
        res.json(event);
    } else {
        res.status(404).json({ message: 'Event not found' });
    }
};

const createEvent = async (req, res) => {
    const { title, description, date, location, venue } = req.body;
    const event = new Event({ title, description, date, location, venue });
    const createdEvent = await event.save();
    res.status(201).json(createdEvent);
};

const registerForEvent = async (req, res) => {
    const event = await Event.findById(req.params.id);
    if (event) {
        if (event.attendees.includes(req.user._id)) {
            return res.status(400).json({ message: 'Already registered' });
        }
        event.attendees.push(req.user._id);
        await event.save();
        res.json({ message: 'Registered successfully' });
    } else {
        res.status(404).json({ message: 'Event not found' });
    }
};

const deleteEvent = async (req, res) => {
    try {
        const event = await Event.findById(req.params.id);

        if (event) {
            await event.deleteOne();
            res.json({ message: 'Event removed' });
        } else {
            res.status(404).json({ message: 'Event not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const createEventReview = async (req, res) => {
    const { rating, comment } = req.body;
    const event = await Event.findById(req.params.id);

    if (event) {
        const alreadyReviewed = event.reviews.find(
            (r) => r.user.toString() === req.user._id.toString()
        );

        if (alreadyReviewed) {
            return res.status(400).json({ message: 'Event already reviewed' });
        }

        const review = {
            user: req.user._id,
            content: comment,
            rating: Number(rating),
        };

        event.reviews.push(review);
        await event.save();

        const newReview = event.reviews[event.reviews.length - 1];
        await event.populate({
            path: 'reviews.user',
            select: 'username email'
        });

        const populatedReview = event.reviews.find(r => r._id.equals(newReview._id));

        res.status(201).json({ message: 'Review added', review: populatedReview });
    } else {
        res.status(404).json({ message: 'Event not found' });
    }
};

const deleteEventReview = async (req, res) => {
    try {
        const event = await Event.findById(req.params.id);

        if (event) {
            const review = event.reviews.find(
                (r) => r._id.toString() === req.params.reviewId
            );

            if (!review) {
                return res.status(404).json({ message: 'Review not found' });
            }

            if (!checkOwnerOrAdmin(req.user, review, 'user')) {
                return res.status(401).json({ message: 'Not authorized' });
            }

            event.reviews = event.reviews.filter(
                (r) => r._id.toString() !== req.params.reviewId
            );
            await event.save();
            res.json({ message: 'Review removed' });
        } else {
            res.status(404).json({ message: 'Event not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { getEvents, getEventById, createEvent, registerForEvent, deleteEvent, createEventReview, deleteEventReview };
