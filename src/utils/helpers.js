export function formatDate(dateStr) {
  if (!dateStr) return '';
  try {
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  } catch {
    return dateStr;
  }
}

export function getSeatsRemaining(capacity, registered) {
  return Math.max(0, capacity - registered);
}

export function getRegistrationPercent(capacity, registered) {
  if (!capacity) return 0;
  return Math.min(100, Math.round((registered / capacity) * 100));
}

export function isFull(capacity, registered) {
  return registered >= capacity;
}

export function isDeadlinePassed(deadlineStr) {
  if (!deadlineStr) return false;
  return new Date(deadlineStr) < new Date();
}

export function daysUntil(dateStr) {
  if (!dateStr) return null;
  const diff = new Date(dateStr) - new Date();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
}

export function sortEvents(events, sortBy) {
  const sorted = [...events];
  switch (sortBy) {
    case 'newest':
      return sorted.sort((a, b) => new Date(b.date) - new Date(a.date));
    case 'most_registered':
      return sorted.sort((a, b) => b.registered - a.registered);
    case 'closing_soon':
      return sorted.sort((a, b) =>
        new Date(a.registrationDeadline) - new Date(b.registrationDeadline)
      );
    case 'upcoming':
    default:
      return sorted.sort((a, b) => new Date(a.date) - new Date(b.date));
  }
}

export function filterEvents(events, { search, category }) {
  return events.filter((e) => {
    const q = search.toLowerCase();
    const matchesSearch =
      !q ||
      e.title.toLowerCase().includes(q) ||
      e.organizer.toLowerCase().includes(q) ||
      e.venue.toLowerCase().includes(q) ||
      (e.description || '').toLowerCase().includes(q);
    const matchesCategory =
      !category || category === 'All' || e.category === category;
    return matchesSearch && matchesCategory;
  });
}

export function cn(...classes) {
  return classes.filter(Boolean).join(' ');
}
