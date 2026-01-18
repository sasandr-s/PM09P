const express = require('express');
const router = express.Router();
const { getEvents, getEventById, createEvent, registerForEvent, deleteEvent, createEventReview, deleteEventReview } = require('../controllers/eventController');
const { protect, admin } = require('../middleware/authMiddleware');

router.route('/').get(getEvents).post(protect, admin, createEvent);
router.route('/:id').get(getEventById).delete(protect, admin, deleteEvent);
router.route('/:id/register').post(protect, registerForEvent);
router.route('/:id/reviews').post(protect, createEventReview);
router.route('/:id/reviews/:reviewId').delete(protect, deleteEventReview);

module.exports = router;
