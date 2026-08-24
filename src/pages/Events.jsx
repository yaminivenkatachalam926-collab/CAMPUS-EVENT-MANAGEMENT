import { useState, useEffect, useMemo } from 'react';
import SearchBar from '../components/SearchBar';
import CategoryFilters from '../components/CategoryFilters';
import EventCard from '../components/EventCard';
import Sidebar from '../components/Sidebar';
import { EventCardSkeleton } from '../components/LoadingSkeleton';
import { eventsData, CATEGORIES } from '../data/events';
import { getCustomEvents, isRegistered, addRegistration, addTicket, incrementEventCount, getEventCount } from '../utils/storage';
import { filterEvents, sortEvents } from '../utils/helpers';
import { createRegistration } from '../utils/registration';
import { getProfile } from '../utils/storage';

export default function Events({ addToast }) {
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [sort, setSort] = useState('upcoming');
  const [registeredIds, setRegisteredIds] = useState(() => {
    // Build set from localStorage
    const regs = JSON.parse(localStorage.getItem('campushub_registrations') || '[]');
    return new Set(regs.map((r) => r.eventId));
  });
  const [eventCounts, setEventCounts] = useState({});

  // All events = base + custom organizer-created
  const allEvents = useMemo(() => {
    const custom = getCustomEvents();
    const baseWithCounts = eventsData.map((e) => ({
      ...e,
      registered: getEventCount(e.id, e.registered),
    }));
    const customWithCounts = custom.map((e) => ({
      ...e,
      registered: getEventCount(e.id, e.registered || 0),
    }));
    return [...baseWithCounts, ...customWithCounts];
  }, [eventCounts]);

  useEffect(() => {
    // Simulate loading
    const t = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(t);
  }, []);

  const filtered = useMemo(() => {
    return sortEvents(filterEvents(allEvents, { search, category }), sort);
  }, [allEvents, search, category, sort]);

  // Category counts
  const counts = useMemo(() => {
    const c = { All: allEvents.length };
    CATEGORIES.slice(1).forEach((cat) => {
      c[cat] = allEvents.filter((e) => e.category === cat).length;
    });
    return c;
  }, [allEvents]);

  function handleClear() {
    setSearch('');
    setCategory('All');
    setSort('upcoming');
  }

  function handleRegister(event) {
    if (registeredIds.has(event.id)) {
      addToast({ type: 'warning', title: 'Already Registered', message: 'You are already registered for this event.' });
      return;
    }
    if (event.registered >= event.capacity) {
      addToast({ type: 'error', title: 'Event Full', message: 'This event is full. No seats available.' });
      return;
    }

    const profile = getProfile();
    const reg = createRegistration(event, profile);
    addRegistration(reg);
    addTicket(reg);
    incrementEventCount(event.id);

    setRegisteredIds((prev) => new Set([...prev, event.id]));
    setEventCounts((prev) => ({ ...prev, [event.id]: (prev[event.id] || 0) + 1 }));

    addToast({
      type: 'success',
      title: 'Registration Successful!',
      message: `Registered for ${event.title}. ID: ${reg.registrationId}`,
    });
  }

  return (
    <div className="max-w-screen-2xl mx-auto px-4 py-6">
      <div className="flex flex-col lg:flex-row gap-6">
        {/* Main content */}
        <div className="flex-1 min-w-0">
          {/* Search / Sort */}
          <div className="mb-4">
            <SearchBar
              search={search}
              onSearch={setSearch}
              sort={sort}
              onSort={setSort}
              onClear={handleClear}
            />
          </div>

          {/* Category filters */}
          <div className="mb-5">
            <CategoryFilters selected={category} onSelect={setCategory} counts={counts} />
          </div>

          {/* Events header */}
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">Upcoming Events</h2>
            <span className="text-sm text-gray-500 dark:text-gray-400">
              {filtered.length} {filtered.length === 1 ? 'event' : 'events'}
            </span>
          </div>

          {/* Grid */}
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {Array.from({ length: 6 }).map((_, i) => (
                <EventCardSkeleton key={i} />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <EmptyState onClear={handleClear} />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {filtered.map((event) => (
                <EventCard
                  key={event.id}
                  event={event}
                  isRegistered={registeredIds.has(event.id)}
                  onRegister={handleRegister}
                />
              ))}
            </div>
          )}
        </div>

        {/* Sidebar (desktop) */}
        <div className="lg:w-72 xl:w-80 shrink-0">
          <div className="lg:sticky lg:top-20">
            <Sidebar />
          </div>
        </div>
      </div>
    </div>
  );
}

function EmptyState({ onClear }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <div className="w-20 h-20 bg-purple-100 dark:bg-purple-900/30 rounded-full flex items-center justify-center mb-4">
        <span className="text-3xl">🔍</span>
      </div>
      <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">No events found</h3>
      <p className="text-gray-500 dark:text-gray-400 mb-5 max-w-xs">
        Try changing your search or filters to discover more events.
      </p>
      <button onClick={onClear} className="btn-primary">
        Clear Filters
      </button>
    </div>
  );
}
