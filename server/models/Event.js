const mongoose = require('mongoose');

const EventSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    category: { type: String, required: true },
    date: { type: String, required: true },
    displayDate: { type: String },
    time: { type: String },
    venue: { type: String, required: true },
    organizer: { type: String, required: true },
    organizerEmail: { type: String, default: '' },
    capacity: { type: Number, required: true, min: 1 },
    registered: { type: Number, default: 0 },
    registrationDeadline: { type: String },
    status: { type: String, enum: ['upcoming', 'ongoing', 'completed', 'cancelled'], default: 'upcoming' },
    description: { type: String, default: '' },
    tags: [{ type: String }],
    image: { type: String, default: null },
    color: { type: String, default: '#7C3AED' },
    attendees: { type: Number, default: 0 },
    // Reference to organizer user (optional)
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    // Mark as seed data (cannot be deleted by organizers)
    isSeed: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Event', EventSchema);
