// Storage keys
const KEYS = {
  REGISTRATIONS: 'campushub_registrations',
  TICKETS: 'campushub_tickets',
  THEME: 'campushub_theme',
  NOTIFICATIONS: 'campushub_notifications',
  PROFILE: 'campushub_profile',
  EVENTS: 'campushub_custom_events',
  ATTENDANCE: 'campushub_attendance',
  EVENT_COUNTS: 'campushub_event_counts',
};

// Generic helpers
function safeGet(key, fallback = null) {
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : fallback;
  } catch {
    return fallback;
  }
}

function safeSet(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

// Registrations
export function getRegistrations() {
  return safeGet(KEYS.REGISTRATIONS, []);
}

export function addRegistration(registration) {
  const existing = getRegistrations();
  existing.push(registration);
  safeSet(KEYS.REGISTRATIONS, existing);
}

export function isRegistered(eventId) {
  const regs = getRegistrations();
  return regs.some((r) => r.eventId === eventId);
}

export function getRegistrationForEvent(eventId) {
  const regs = getRegistrations();
  return regs.find((r) => r.eventId === eventId) || null;
}

// Tickets
export function getTickets() {
  return safeGet(KEYS.TICKETS, []);
}

export function addTicket(ticket) {
  const existing = getTickets();
  existing.push(ticket);
  safeSet(KEYS.TICKETS, existing);
}

export function getTicketByRegId(regId) {
  return getTickets().find((t) => t.registrationId === regId) || null;
}

// Theme
export function getTheme() {
  return safeGet(KEYS.THEME, 'light');
}

export function setTheme(theme) {
  safeSet(KEYS.THEME, theme);
}

// Notifications
export function getNotificationReadState() {
  return safeGet(KEYS.NOTIFICATIONS, {});
}

export function markNotificationRead(id) {
  const state = getNotificationReadState();
  state[id] = true;
  safeSet(KEYS.NOTIFICATIONS, state);
}

export function markAllNotificationsRead(ids) {
  const state = getNotificationReadState();
  ids.forEach((id) => { state[id] = true; });
  safeSet(KEYS.NOTIFICATIONS, state);
}

// Profile
export function getProfile() {
  return safeGet(KEYS.PROFILE, {
    name: 'Krishna Kumar',
    role: 'Student',
    studentId: 'CH2026ST1027',
    department: 'Computer Science & Engineering',
    year: '3rd Year',
    email: 'krishna.kumar@campushub.edu',
  });
}

export function saveProfile(profile) {
  safeSet(KEYS.PROFILE, profile);
}

// Custom Events (Organizer created)
export function getCustomEvents() {
  return safeGet(KEYS.EVENTS, []);
}

export function saveCustomEvent(event) {
  const existing = getCustomEvents();
  const idx = existing.findIndex((e) => e.id === event.id);
  if (idx >= 0) {
    existing[idx] = event;
  } else {
    existing.push(event);
  }
  safeSet(KEYS.EVENTS, existing);
}

export function deleteCustomEvent(id) {
  const existing = getCustomEvents();
  safeSet(KEYS.EVENTS, existing.filter((e) => e.id !== id));
}

// Attendance / Check-ins
export function getAttendance() {
  return safeGet(KEYS.ATTENDANCE, []);
}

export function markAttendance(registrationId) {
  const existing = getAttendance();
  if (!existing.includes(registrationId)) {
    existing.push(registrationId);
    safeSet(KEYS.ATTENDANCE, existing);
  }
}

export function isCheckedIn(registrationId) {
  return getAttendance().includes(registrationId);
}

// Event registration counts (incremented on registration)
export function getEventCounts() {
  return safeGet(KEYS.EVENT_COUNTS, {});
}

export function incrementEventCount(eventId) {
  const counts = getEventCounts();
  counts[eventId] = (counts[eventId] || 0) + 1;
  safeSet(KEYS.EVENT_COUNTS, counts);
}

export function getEventCount(eventId, baseCount) {
  const counts = getEventCounts();
  return baseCount + (counts[eventId] || 0);
}
