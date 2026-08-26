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

// Profile — dynamically reads current logged in user from localStorage
export function getProfile() {
  try {
    const userStr = localStorage.getItem('campushub_current_user');
    if (userStr) {
      const u = JSON.parse(userStr);
      return {
        name: u.name || 'Student Participant',
        role: u.role === 'organizer' ? 'Organizer' : 'Student',
        studentId: u.studentId || 'CH2026ST1027',
        department: u.department || 'Computer Science & Engineering',
        year: u.year || '3rd Year',
        email: u.email || '',
      };
    }
  } catch {}

  return safeGet(KEYS.PROFILE, {
    name: 'Student Participant',
    role: 'Student',
    studentId: 'CH2026ST1027',
    department: 'Computer Science & Engineering',
    year: '3rd Year',
    email: '',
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

export function deleteCustomEvent(eventId) {
  const existing = getCustomEvents();
  const filtered = existing.filter((e) => e.id !== eventId);
  safeSet(KEYS.EVENTS, filtered);
}

// Attendance (Organizer verified)
export function getAttendance() {
  return safeGet(KEYS.ATTENDANCE, {});
}

export function markAttendance(regId) {
  const state = getAttendance();
  state[regId] = {
    checkedIn: true,
    time: new Date().toISOString(),
  };
  safeSet(KEYS.ATTENDANCE, state);
}

export function isCheckedIn(regId) {
  const state = getAttendance();
  return !!state[regId]?.checkedIn;
}

// Event counts
export function getEventCounts() {
  return safeGet(KEYS.EVENT_COUNTS, {});
}

export function incrementEventCount(eventId) {
  const counts = getEventCounts();
  counts[eventId] = (counts[eventId] || 0) + 1;
  safeSet(KEYS.EVENT_COUNTS, counts);
}

export function getEventCount(eventId, baseCount = 0) {
  const counts = getEventCounts();
  return baseCount + (counts[eventId] || 0);
}
