const mongoose = require('mongoose');

const RegistrationSchema = new mongoose.Schema(
  {
    registrationId: { type: String, required: true, unique: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    event: { type: mongoose.Schema.Types.ObjectId, ref: 'Event', required: true },
    // Denormalized fields for quick display (no need to populate every time)
    studentName: { type: String },
    studentId: { type: String },
    eventTitle: { type: String },
    eventDisplayDate: { type: String },
    eventVenue: { type: String },
    checkedIn: { type: Boolean, default: false },
    checkedInAt: { type: Date, default: null },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Registration', RegistrationSchema);
