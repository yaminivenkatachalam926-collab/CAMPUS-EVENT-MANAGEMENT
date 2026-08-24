import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, Clock, MapPin, Users, ArrowRight, CheckCircle } from 'lucide-react';
import { CATEGORY_COLORS } from '../data/events';
import { getRegistrationPercent, isFull } from '../utils/helpers';

const FALLBACK_GRADIENT = {
  Technical: 'from-blue-600 to-purple-600',
  Cultural: 'from-pink-500 to-orange-400',
  Sports: 'from-orange-500 to-amber-400',
  Competition: 'from-red-600 to-pink-500',
  Workshop: 'from-yellow-500 to-green-500',
  Seminar: 'from-teal-500 to-cyan-400',
  Club: 'from-purple-600 to-indigo-500',
  Other: 'from-gray-500 to-gray-700',
};

export default function EventCard({ event, isRegistered, onRegister }) {
  const navigate = useNavigate();
  const [imgError, setImgError] = useState(false);
  const percent = getRegistrationPercent(event.capacity, event.registered);
  const full = isFull(event.capacity, event.registered);
  const badgeColor = CATEGORY_COLORS[event.category] || 'bg-gray-100 text-gray-700';
  const gradient = FALLBACK_GRADIENT[event.category] || 'from-purple-600 to-blue-600';

  function handleCardClick() {
    navigate(`/event/${event.id}`);
  }

  function handleRegister(e) {
    e.stopPropagation();
    onRegister(event);
  }

  return (
    <article
      onClick={handleCardClick}
      className="card overflow-hidden group cursor-pointer hover:shadow-card-hover hover:-translate-y-1 transition-all duration-300"
      aria-label={`Event: ${event.title}`}
    >
      {/* Image */}
      <div className="relative overflow-hidden h-48">
        {!imgError ? (
          <img
            src={event.image}
            alt={event.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            onError={() => setImgError(true)}
            loading="lazy"
          />
        ) : (
          <div className={`w-full h-full bg-gradient-to-br ${gradient} flex items-center justify-center`}>
            <span className="text-5xl">🎓</span>
          </div>
        )}

        {/* Overlay gradient */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />

        {/* Category badge */}
        <span className={`absolute top-3 left-3 badge text-[11px] font-bold tracking-wider ${badgeColor} shadow`}>
          {event.category}
        </span>

        {/* Registration status */}
        <span className={`absolute top-3 right-3 flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full shadow ${
          full
            ? 'bg-red-100 text-red-700'
            : 'bg-green-100 text-green-700'
        }`}>
          <span className={`w-1.5 h-1.5 rounded-full ${full ? 'bg-red-500' : 'bg-green-500'}`} />
          {full ? 'Full' : 'Registration Open'}
        </span>
      </div>

      {/* Content */}
      <div className="p-4">
        <h3 className="font-bold text-gray-900 dark:text-white text-base leading-tight mb-2 group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors line-clamp-2">
          {event.title}
        </h3>

        <div className="space-y-1.5 text-xs text-gray-500 dark:text-gray-400 mb-3">
          <div className="flex items-center gap-2">
            <Calendar className="w-3.5 h-3.5 shrink-0 text-purple-500" />
            <span>{event.displayDate}</span>
            <Clock className="w-3.5 h-3.5 shrink-0 text-purple-500 ml-2" />
            <span>{event.time}</span>
          </div>
          <div className="flex items-center gap-2">
            <MapPin className="w-3.5 h-3.5 shrink-0 text-purple-500" />
            <span className="truncate">{event.venue}</span>
          </div>
          <div className="flex items-center gap-2">
            <Users className="w-3.5 h-3.5 shrink-0 text-purple-500" />
            <span className="truncate">{event.organizer}</span>
          </div>
        </div>

        {/* Registration progress */}
        <div className="mb-3">
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="text-gray-500 dark:text-gray-400">{event.registered} / {event.capacity} Registered</span>
            <span className={`font-semibold ${
              percent >= 90 ? 'text-red-500' : percent >= 70 ? 'text-orange-500' : 'text-green-600'
            }`}>{percent}%</span>
          </div>
          <div className="w-full h-1.5 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                percent >= 90
                  ? 'bg-red-500'
                  : percent >= 70
                  ? 'bg-orange-400'
                  : 'bg-gradient-to-r from-purple-500 to-blue-500'
              }`}
              style={{ width: `${percent}%` }}
              role="progressbar"
              aria-valuenow={percent}
              aria-valuemin={0}
              aria-valuemax={100}
            />
          </div>
        </div>

        {/* Register button */}
        {isRegistered ? (
          <button
            onClick={handleRegister}
            className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold bg-green-50 dark:bg-green-900/30 text-green-700 dark:text-green-400 border border-green-200 dark:border-green-800 cursor-default"
            disabled
          >
            <CheckCircle className="w-4 h-4" />
            Registered ✓
          </button>
        ) : (
          <button
            onClick={handleRegister}
            disabled={full}
            className={`w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 ${
              full
                ? 'bg-gray-100 dark:bg-gray-800 text-gray-400 cursor-not-allowed'
                : 'btn-primary'
            }`}
          >
            {full ? 'Event Full' : (
              <>Register Now <ArrowRight className="w-4 h-4" /></>
            )}
          </button>
        )}
      </div>
    </article>
  );
}
