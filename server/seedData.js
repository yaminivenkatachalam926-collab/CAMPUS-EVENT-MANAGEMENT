/**
 * seedData.js
 * Populates initial events and preset Organizer/Student users in MongoDB.
 * Usage: node seedData.js
 */

require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const Event = require('./models/Event');
const User = require('./models/User');

const events = [
  {
    title: 'AI & Machine Learning Summit',
    category: 'Technical',
    date: '2025-09-15',
    displayDate: '15 September 2025',
    time: '9:00 AM',
    venue: 'Main Auditorium, Block A',
    organizer: 'Tech Club',
    organizerEmail: 'techclub@campus.edu',
    capacity: 300,
    registered: 72,
    registrationDeadline: '2025-09-12',
    status: 'upcoming',
    description: 'Explore the latest trends in AI and Machine Learning with industry experts. Includes live demos, panel discussions, and hands-on workshops.',
    tags: ['AI', 'ML', 'Deep Learning', 'Python'],
    color: '#3B82F6',
    attendees: 0,
    isSeed: true,
  },
  {
    title: 'Cultural Fest 2025',
    category: 'Cultural',
    date: '2025-09-22',
    displayDate: '22 September 2025',
    time: '10:00 AM',
    venue: 'Open Air Theatre',
    organizer: 'Cultural Committee',
    organizerEmail: 'cultural@campus.edu',
    capacity: 500,
    registered: 210,
    registrationDeadline: '2025-09-18',
    status: 'upcoming',
    description: 'Annual cultural extravaganza featuring dance, music, drama, and art exhibitions. A celebration of diversity and talent.',
    tags: ['Dance', 'Music', 'Drama', 'Art'],
    color: '#EC4899',
    attendees: 0,
    isSeed: true,
  },
  {
    title: 'Inter-College Cricket Tournament',
    category: 'Sports',
    date: '2025-09-28',
    displayDate: '28 September 2025',
    time: '8:00 AM',
    venue: 'Sports Ground',
    organizer: 'Sports Council',
    organizerEmail: 'sports@campus.edu',
    capacity: 200,
    registered: 180,
    registrationDeadline: '2025-09-24',
    status: 'upcoming',
    description: 'Exciting cricket tournament between college teams. Prizes worth ₹25,000 for winners.',
    tags: ['Cricket', 'Sports', 'Tournament'],
    color: '#F97316',
    attendees: 0,
    isSeed: true,
  },
  {
    title: 'Web Development Bootcamp',
    category: 'Workshop',
    date: '2025-09-08',
    displayDate: '8 September 2025',
    time: '10:00 AM',
    venue: 'Computer Lab 3, Block B',
    organizer: 'Developer Society',
    organizerEmail: 'devsoc@campus.edu',
    capacity: 60,
    registered: 55,
    registrationDeadline: '2025-09-05',
    status: 'upcoming',
    description: '3-day intensive bootcamp covering React, Node.js, MongoDB and deployment. Build a full-stack app from scratch.',
    tags: ['React', 'Node.js', 'MongoDB', 'Full Stack'],
    color: '#EAB308',
    attendees: 0,
    isSeed: true,
  },
  {
    title: 'IEEE Tech Seminar: IoT & Edge Computing',
    category: 'Seminar',
    date: '2025-09-10',
    displayDate: '10 September 2025',
    time: '2:00 PM',
    venue: 'Seminar Hall 1',
    organizer: 'IEEE Student Branch',
    organizerEmail: 'ieee@campus.edu',
    capacity: 150,
    registered: 120,
    registrationDeadline: '2025-09-08',
    status: 'upcoming',
    description: 'Technical seminar on Internet of Things, Edge Computing, and real-world applications. Guest lecture by industry professionals.',
    tags: ['IoT', 'Edge Computing', 'IEEE', 'Networking'],
    color: '#14B8A6',
    attendees: 0,
    isSeed: true,
  },
  {
    title: 'HackFest 2025 — 24-Hour Hackathon',
    category: 'Competition',
    date: '2025-10-05',
    displayDate: '5 October 2025',
    time: '9:00 AM',
    venue: 'Innovation Hub, Block C',
    organizer: 'Coding Club',
    organizerEmail: 'codingclub@campus.edu',
    capacity: 150,
    registered: 95,
    registrationDeadline: '2025-10-01',
    status: 'upcoming',
    description: '24-hour hackathon with exciting problem statements in Healthcare, FinTech, and Sustainability. Prize pool: ₹1 Lakh.',
    tags: ['Hackathon', 'Coding', 'Innovation', 'Prizes'],
    color: '#EF4444',
    attendees: 0,
    isSeed: true,
  },
  {
    title: 'Entrepreneurship Conclave 2025',
    category: 'Seminar',
    date: '2025-10-12',
    displayDate: '12 October 2025',
    time: '10:00 AM',
    venue: 'Conference Room, Admin Block',
    organizer: 'E-Cell',
    organizerEmail: 'ecell@campus.edu',
    capacity: 100,
    registered: 60,
    registrationDeadline: '2025-10-09',
    status: 'upcoming',
    description: 'Meet successful entrepreneurs, pitch your startup ideas, and network with investors. Includes mentoring sessions.',
    tags: ['Entrepreneurship', 'Startup', 'Networking', 'Innovation'],
    color: '#8B5CF6',
    attendees: 0,
    isSeed: true,
  },
  {
    title: 'Photography Club Exhibition',
    category: 'Club',
    date: '2025-09-18',
    displayDate: '18 September 2025',
    time: '11:00 AM',
    venue: 'Art Gallery, Main Building',
    organizer: 'Photography Club',
    organizerEmail: 'photoclub@campus.edu',
    capacity: 200,
    registered: 45,
    registrationDeadline: '2025-09-16',
    status: 'upcoming',
    description: 'Annual photography exhibition showcasing the best works by club members. Theme: "Moments in Time".',
    tags: ['Photography', 'Art', 'Exhibition', 'Creativity'],
    color: '#6366F1',
    attendees: 0,
    isSeed: true,
  },
];

async function seed() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected to MongoDB');

    // Delete existing seed events
    await Event.deleteMany({ isSeed: true });
    console.log('🗑️  Cleared old seed events');

    await Event.insertMany(events);
    console.log(`🌱 Seeded ${events.length} events successfully!`);

    // Create / Update Organizer user: Krishna123@gmail.com
    const organizerEmail = 'krishna123@gmail.com';
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash('442006', salt);

    await User.findOneAndUpdate(
      { email: organizerEmail },
      {
        name: 'Krishna (Organizer)',
        email: organizerEmail,
        password: hashedPassword,
        role: 'organizer',
        department: 'Campus Event Management',
      },
      { upsert: true, new: true }
    );
    console.log('👤 Created/Updated Organizer user: Krishna123@gmail.com');

    mongoose.connection.close();
    console.log('✅ Done!');
  } catch (err) {
    console.error('❌ Seed failed:', err);
    process.exit(1);
  }
}

seed();
