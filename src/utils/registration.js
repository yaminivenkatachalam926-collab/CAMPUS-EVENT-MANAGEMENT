export function generateRegistrationId() {
  const year = new Date().getFullYear();
  const num = Math.floor(1000 + Math.random() * 9000);
  return `REG-${year}-${num}`;
}

export function generateEventId() {
  return `EVT-${Date.now()}-${Math.random().toString(36).substr(2, 6).toUpperCase()}`;
}

export function createRegistration(event, student) {
  return {
    id: generateRegistrationId(),
    eventId: event.id,
    eventTitle: event.title,
    eventDate: event.date,
    eventDisplayDate: event.displayDate,
    eventTime: event.time,
    eventVenue: event.venue,
    eventOrganizer: event.organizer,
    eventCategory: event.category,
    eventImage: event.image,
    registrationId: generateRegistrationId(),
    studentId: student.studentId,
    studentName: student.name,
    studentEmail: student.email,
    registeredAt: new Date().toISOString(),
    status: 'registered',
  };
}
