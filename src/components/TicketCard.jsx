import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, Clock, MapPin, QrCode, CheckCircle, ExternalLink } from 'lucide-react';
import { CATEGORY_COLORS } from '../data/events';
import { isCheckedIn } from '../utils/storage';

export default function TicketCard({ ticket, onViewTicket }) {
  const [imgError, setImgError] = useState(false);
  const badgeColor = CATEGORY_COLORS[ticket.eventCategory] || 'bg-gray-100 text-gray-700';
  const checkedIn = isCheckedIn(ticket.registrationId);

  return (
    <div className="card p-4 flex gap-3 hover:shadow-card-hover transition-all group">
      {/* Thumbnail */}
      <div className="w-20 h-20 rounded-xl overflow-hidden shrink-0">
        {!imgError ? (
          <img
            src={ticket.eventImage}
            alt={ticket.eventTitle}
            className="w-full h-full object-cover"
            onError={() => setImgError(true)}
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-purple-600 to-blue-600 flex items-center justify-center">
            <span className="text-2xl">🎓</span>
          </div>
        )}
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <h4 className="font-semibold text-gray-900 dark:text-white text-sm leading-tight line-clamp-2 group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors">
            {ticket.eventTitle}
          </h4>
          <span className={`badge text-[10px] shrink-0 ${badgeColor}`}>{ticket.eventCategory}</span>
        </div>

        <div className="mt-1.5 space-y-1 text-xs text-gray-500 dark:text-gray-400">
          <div className="flex items-center gap-1.5">
            <Calendar className="w-3 h-3 shrink-0 text-purple-400" />
            <span>{ticket.eventDisplayDate}</span>
            <Clock className="w-3 h-3 shrink-0 text-purple-400 ml-1" />
            <span>{ticket.eventTime}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <MapPin className="w-3 h-3 shrink-0 text-purple-400" />
            <span className="truncate">{ticket.eventVenue}</span>
          </div>
        </div>

        <div className="flex items-center justify-between mt-2">
          <div className="flex items-center gap-1.5">
            <span
              className={`flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full ${
                checkedIn
                  ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                  : 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400'
              }`}
            >
              {checkedIn ? <CheckCircle className="w-3 h-3" /> : <QrCode className="w-3 h-3" />}
              {checkedIn ? 'Checked-in' : 'Registered'}
            </span>
          </div>
          <button
            onClick={() => onViewTicket(ticket)}
            className="flex items-center gap-1 text-xs text-purple-600 dark:text-purple-400 hover:text-purple-700 font-medium"
          >
            View Ticket <ExternalLink className="w-3 h-3" />
          </button>
        </div>

        <p className="text-[10px] text-gray-400 font-mono mt-1">{ticket.registrationId}</p>
      </div>
    </div>
  );
}
