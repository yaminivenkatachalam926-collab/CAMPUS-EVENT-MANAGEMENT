const express = require('express');
const router = express.Router();
const Registration = require('../models/Registration');
const Event = require('../models/Event');
const authMiddleware = require('../middleware/auth');

// Helper to generate registration ID
function generateRegId(eventTitle) {
  const prefix = 'CH';
  const eventCode = eventTitle.replace(/\s+/g, '').slice(0, 3).toUpperCase();
  const date = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `${prefix}-${eventCode}-${date}-${rand}`;
}

// ─── GET /api/registrations ───────────────────────────────────────────────────
// Get all registrations for the logged-in user (their tickets)
router.get('/', authMiddleware, async (req, res) => {
  try {
    const regs = await Registration.find({ user: req.user._id })
      .populate('event', 'title displayDate date time venue category color')
      .sort({ createdAt: -1 });
    res.json({ registrations: regs });
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
});

// ─── GET /api/registrations/all ───────────────────────────────────────────────
// Organizer — get all registrations
router.get('/all', authMiddleware, async (req, res) => {
  if (req.user.role !== 'organizer') {
    return res.status(403).json({ message: 'Organizers only.' });
  }
  try {
    const regs = await Registration.find()
      .populate('user', 'name email studentId')
      .populate('event', 'title displayDate venue')
      .sort({ createdAt: -1 });
    res.json({ registrations: regs });
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
});

// ─── GET /api/registrations/check/:eventId ────────────────────────────────────
// Check if logged-in user is already registered for an event
router.get('/check/:eventId', authMiddleware, async (req, res) => {
  try {
    const reg = await Registration.findOne({ user: req.user._id, event: req.params.eventId });
    res.json({ registered: !!reg, registration: reg || null });
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
});

// ─── POST /api/registrations ──────────────────────────────────────────────────
// Register logged-in student for an event
router.post('/', authMiddleware, async (req, res) => {
  if (req.user.role !== 'student') {
    return res.status(403).json({ message: 'Only students can register for events.' });
  }
  try {
    const { eventId } = req.body;
    if (!eventId) return res.status(400).json({ message: 'eventId is required.' });

    // Check event exists
    const event = await Event.findById(eventId);
    if (!event) return res.status(404).json({ message: 'Event not found.' });

    // Check already registered
    const exists = await Registration.findOne({ user: req.user._id, event: eventId });
    if (exists) return res.status(409).json({ message: 'You are already registered for this event.' });

    // Check capacity
    if (event.registered >= event.capacity) {
      return res.status(400).json({ message: 'This event is fully booked.' });
    }

    // Check deadline
    if (event.registrationDeadline) {
      const deadline = new Date(event.registrationDeadline);
      if (new Date() > deadline) {
        return res.status(400).json({ message: 'Registration deadline has passed.' });
      }
    }

    // Create registration
    const regId = generateRegId(event.title);
    const registration = new Registration({
      registrationId: regId,
      user: req.user._id,
      event: eventId,
      studentName: req.user.name,
      studentId: req.user.studentId || req.user._id.toString(),
      eventTitle: event.title,
      eventDisplayDate: event.displayDate || event.date,
      eventVenue: event.venue,
    });

    await registration.save();

    // Increment event registered count
    await Event.findByIdAndUpdate(eventId, { $inc: { registered: 1 } });

    res.status(201).json({
      message: 'Registered successfully!',
      registration,
    });
  } catch (err) {
    console.error('Register for event error:', err);
    res.status(500).json({ message: 'Server error.' });
  }
});

// ─── POST /api/registrations/verify ──────────────────────────────────────────
// Organizer — search registration by ID and mark attendance
router.get('/verify/:regId', authMiddleware, async (req, res) => {
  if (req.user.role !== 'organizer') {
    return res.status(403).json({ message: 'Organizers only.' });
  }
  try {
    const reg = await Registration.findOne({ registrationId: req.params.regId })
      .populate('user', 'name email studentId department year')
      .populate('event', 'title displayDate venue');

    if (!reg) return res.status(404).json({ message: 'Registration not found.' });
    res.json({ registration: reg });
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
});

// ─── PATCH /api/registrations/:regId/checkin ─────────────────────────────────
// Organizer — mark attendance
router.patch('/:regId/checkin', authMiddleware, async (req, res) => {
  if (req.user.role !== 'organizer') {
    return res.status(403).json({ message: 'Organizers only.' });
  }
  try {
    const reg = await Registration.findOneAndUpdate(
      { registrationId: req.params.regId },
      { checkedIn: true, checkedInAt: new Date() },
      { new: true }
    );
    if (!reg) return res.status(404).json({ message: 'Registration not found.' });

    // Increment event attendees
    await Event.findByIdAndUpdate(reg.event, { $inc: { attendees: 1 } });

    res.json({ message: 'Attendance marked.', registration: reg });
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
});

module.exports = router;
