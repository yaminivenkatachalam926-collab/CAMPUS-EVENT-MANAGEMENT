import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft, Calendar, Clock, MapPin, Users, CheckCircle,
  ArrowRight, Mail, AlertCircle
} from 'lucide-react';
import { eventsData, CATEGORY_COLORS } from '../data/events';
import { getCustomEvents, isRegistered, addRegistration, addTicket, incrementEventCount, getEventCount, getProfile } from '../utils/storage';
import { createRegistration } from '../utils/registration';
import { getRegistrationPercent, isFull, getSeatsRemaining, daysUntil } from '../utils/helpers';
import { getCurrentUser } from '../utils/auth';

const FALLBACK_GRADIENT = {
  Technical: 'from-blue-600 to-purple-700',
  Cultural: 'from-pink-500 to-orange-400',
  Sports: 'from-orange-500 to-amber-500',
  Competition: 'from-red-600 to-pink-600',
  Workshop: 'from-yellow-500 to-green-500',
  Seminar: 'from-teal-500 to-cyan-500',
  Club: 'from-purple-600 to-indigo-600',
  Other: 'from-gray-500 to-gray-700',
};

export default function EventDetails({ addToast }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [imgError, setImgError] = useState(false);
  const [registered, setRegistered] = useState(false);
  const [registeredCount, setRegisteredCount] = useState(0);

  // Find event
  const allEvents = [...eventsData, ...getCustomEvents()];
  const event = allEvents.find((e) => e.id === id);

  useEffect(() => {
    if (event) {
      setRegistered(isRegistered(event.id));
      setRegisteredCount(getEventCount(event.id, event.registered));
    }
  }, [id]);

  if (!event) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
        <div className="text-6xl mb-4">🎫</div>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Event Not Found</h2>
        <p className="text-gray-500 dark:text-gray-400 mb-6">This event doesn't exist or has been removed.</p>
        <button onClick={() => navigate('/events')} className="btn-primary">
          <ArrowLeft className="w-4 h-4" /> Back to Events
        </button>
      </div>
    );
  }

  const percent = getRegistrationPercent(event.capacity, registeredCount);
  const full = isFull(event.capacity, registeredCount);
  const seatsLeft = getSeatsRemaining(event.capacity, registeredCount);
  const deadlineDays = daysUntil(event.registrationDeadline);
  const badgeColor = CATEGORY_COLORS[event.category] || 'bg-gray-100 text-gray-700';
  const gradient = FALLBACK_GRADIENT[event.category] || 'from-purple-600 to-blue-600';

  function handleRegister() {
    if (registered) {
      addToast({ type: 'warning', message: 'You are already registered for this event.' });
      return;
    }
    if (full) {
      addToast({ type: 'error', message: 'This event is full.' });
      return;
    }
    const profile = getProfile();
    const currentUser = getCurrentUser();
    const studentData = {
      ...profile,
      name: currentUser?.name || profile.name,
      email: currentUser?.email || profile.email,
      studentId: currentUser?.studentId || profile.studentId,
    };
    const reg = createRegistration(event, studentData);
    addRegistration(reg);
    addTicket(reg);
    incrementEventCount(event.id);
    setRegistered(true);
    setRegisteredCount((c) => c + 1);
    addToast({
      type: 'success',
      title: 'Registration Successful!',
      message: `Registered for ${event.title}. ID: ${reg.registrationId}`,
    });
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      {/* Back button */}
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400 hover:text-purple-600 dark:hover:text-purple-400 mb-6 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Events
      </button>

      <div className="card overflow-hidden">
        {/* Banner */}
        <div className="relative h-64 sm:h-80">
          {!imgError ? (
            <img
              src={event.image}
              alt={event.title}
              className="w-full h-full object-cover"
              onError={() => setImgError(true)}
            />
          ) : (
            <div className={`w-full h-full bg-gradient-to-br ${gradient} flex items-center justify-center`}>
              <span className="text-7xl">🎓</span>
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />
          <div className="absolute bottom-6 left-6 right-6">
            <span className={`badge ${badgeColor} mb-2`}>{event.category}</span>
            <h1 className="text-2xl sm:text-3xl font-bold text-white leading-tight">{event.title}</h1>
          </div>
          <div className="absolute top-4 right-4">
            <span className={`flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full shadow ${
              full ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'
            }`}>
              <span className={`w-2 h-2 rounded-full ${full ? 'bg-red-500' : 'bg-green-500'}`} />
              {full ? 'Registration Closed' : 'Registration Open'}
            </span>
          </div>
        </div>

        <div className="p-6 sm:p-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left - details */}
            <div className="lg:col-span-2">
              <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-2">About this Event</h2>
              <p className="text-gray-600 dark:text-gray-300 leading-relaxed mb-6">{event.description}</p>

              {/* Info grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
                <InfoCard icon={Calendar} label="Date" value={event.displayDate} />
                <InfoCard icon={Clock} label="Time" value={event.time} />
                <InfoCard icon={MapPin} label="Venue" value={event.venue} />
                <InfoCard icon={Users} label="Organizer" value={event.organizer} />
                {event.organizerEmail && (
                  <InfoCard icon={Mail} label="Contact" value={event.organizerEmail} />
                )}
                <InfoCard
                  icon={AlertCircle}
                  label="Registration Deadline"
                  value={event.registrationDeadline || 'TBA'}
                />
              </div>

              {/* Tags */}
              {event.tags?.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {event.tags.map((tag) => (
                    <span
                      key={tag}
                      className="px-3 py-1 bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 text-xs font-medium rounded-full"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Right - registration */}
            <div>
              <div className="bg-gray-50 dark:bg-gray-800/50 rounded-2xl p-5">
                <h3 className="font-bold text-gray-900 dark:text-white mb-4">Registration</h3>

                {/* Seats */}
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-gray-500 dark:text-gray-400">
                    {registeredCount} / {event.capacity} Registered
                  </span>
                  <span className={`font-semibold ${
                    percent >= 90 ? 'text-red-500' : percent >= 70 ? 'text-orange-500' : 'text-green-600'
                  }`}>{percent}%</span>
                </div>
                <div className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-full mb-3 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${
                      percent >= 90 ? 'bg-red-500' : percent >= 70 ? 'bg-orange-400' : 'bg-gradient-to-r from-purple-500 to-blue-500'
                    }`}
                    style={{ width: `${percent}%` }}
                  />
                </div>

                <div className="space-y-2 text-sm mb-5">
                  <div className="flex justify-between">
                    <span className="text-gray-500 dark:text-gray-400">Seats Remaining</span>
                    <span className={`font-bold ${seatsLeft < 20 ? 'text-red-600' : 'text-green-600'}`}>
                      {seatsLeft}
                    </span>
                  </div>
                  {deadlineDays !== null && (
                    <div className="flex justify-between">
                      <span className="text-gray-500 dark:text-gray-400">Deadline</span>
                      <span className={`font-semibold ${
                        deadlineDays < 3 ? 'text-red-600' : deadlineDays < 7 ? 'text-orange-500' : 'text-gray-700 dark:text-gray-300'
                      }`}>
                        {deadlineDays <= 0 ? 'Closed' : `${deadlineDays} days left`}
                      </span>
                    </div>
                  )}
                </div>

                {registered ? (
                  <button
                    disabled
                    className="w-full flex items-center justify-center gap-2 py-3 rounded-xl font-semibold bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 border border-green-200 dark:border-green-800 cursor-default"
                  >
                    <CheckCircle className="w-5 h-5" />
                    Registered ✓
                  </button>
                ) : (
                  <button
                    onClick={handleRegister}
                    disabled={full}
                    className={`w-full flex items-center justify-center gap-2 py-3 rounded-xl font-semibold transition-all ${
                      full
                        ? 'bg-gray-100 dark:bg-gray-800 text-gray-400 cursor-not-allowed'
                        : 'btn-primary'
                    }`}
                  >
                    {full ? 'Event Full' : <><span>Register Now</span> <ArrowRight className="w-4 h-4" /></>}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function InfoCard({ icon: Icon, label, value }) {
  return (
    <div className="flex items-start gap-3 p-3 bg-gray-50 dark:bg-gray-800/50 rounded-xl">
      <div className="w-8 h-8 bg-purple-100 dark:bg-purple-900/30 rounded-lg flex items-center justify-center shrink-0">
        <Icon className="w-4 h-4 text-purple-600" />
      </div>
      <div>
        <p className="text-[11px] text-gray-400 dark:text-gray-500 uppercase tracking-wide font-medium">{label}</p>
        <p className="text-sm font-semibold text-gray-900 dark:text-white">{value}</p>
      </div>
    </div>
  );
}
