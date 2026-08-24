const express = require('express');
const router = express.Router();
const Event = require('../models/Event');
const authMiddleware = require('../middleware/auth');

// ─── GET /api/events ──────────────────────────────────────────────────────────
// Public — all users can view events
router.get('/', async (req, res) => {
  try {
    const { category, search, status } = req.query;
    const filter = {};

    if (category && category !== 'All') filter.category = category;
    if (status) filter.status = status;
    if (search) filter.title = { $regex: search, $options: 'i' };

    const events = await Event.find(filter).sort({ date: 1 });
    res.json({ events });
  } catch (err) {
    console.error('Get events error:', err);
    res.status(500).json({ message: 'Server error.' });
  }
});

// ─── GET /api/events/:id ──────────────────────────────────────────────────────
router.get('/:id', async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: 'Event not found.' });
    res.json({ event });
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
});

// ─── POST /api/events ─────────────────────────────────────────────────────────
// Organizer only
router.post('/', authMiddleware, async (req, res) => {
  if (req.user.role !== 'organizer') {
    return res.status(403).json({ message: 'Only organizers can create events.' });
  }
  try {
    const {
      title, category, date, displayDate, time, venue, organizer,
      organizerEmail, capacity, registrationDeadline, status,
      description, tags, color,
    } = req.body;

    if (!title || !category || !date || !venue || !organizer || !capacity) {
      return res.status(400).json({ message: 'Title, category, date, venue, organizer, and capacity are required.' });
    }

    const event = new Event({
      title, category, date, displayDate, time, venue, organizer,
      organizerEmail, capacity, registrationDeadline, status,
      description, tags, color,
      createdBy: req.user._id,
    });

    await event.save();
    res.status(201).json({ message: 'Event created.', event });
  } catch (err) {
    console.error('Create event error:', err);
    res.status(500).json({ message: 'Server error.' });
  }
});

// ─── PUT /api/events/:id ──────────────────────────────────────────────────────
// Organizer only — edit their own event
router.put('/:id', authMiddleware, async (req, res) => {
  if (req.user.role !== 'organizer') {
    return res.status(403).json({ message: 'Only organizers can edit events.' });
  }
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: 'Event not found.' });
    if (event.isSeed) return res.status(403).json({ message: 'Seed events cannot be edited.' });

    const updates = req.body;
    delete updates._id;
    delete updates.createdBy;
    delete updates.isSeed;

    const updated = await Event.findByIdAndUpdate(req.params.id, updates, { new: true });
    res.json({ message: 'Event updated.', event: updated });
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
});

// ─── DELETE /api/events/:id ───────────────────────────────────────────────────
// Organizer only — delete their own event
router.delete('/:id', authMiddleware, async (req, res) => {
  if (req.user.role !== 'organizer') {
    return res.status(403).json({ message: 'Only organizers can delete events.' });
  }
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: 'Event not found.' });
    if (event.isSeed) return res.status(403).json({ message: 'Default events cannot be deleted.' });

    await Event.findByIdAndDelete(req.params.id);
    res.json({ message: 'Event deleted.' });
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
});

module.exports = router;
