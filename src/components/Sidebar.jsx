import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { QrCode, Ticket, ArrowRight, Calendar, Clock, MapPin, CheckCircle } from 'lucide-react';
import { getTickets, isCheckedIn } from '../utils/storage';
import TicketCard from './TicketCard';
import TicketModal from './TicketModal';

export default function Sidebar() {
  const navigate = useNavigate();
  const tickets = getTickets().slice(0, 4);
  const [selectedTicket, setSelectedTicket] = useState(null);

  return (
    <aside className="w-full" aria-label="My Tickets sidebar">
      <div className="card p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <Ticket className="w-5 h-5 text-purple-600" />
            My Tickets
          </h3>
          <span className="text-xs text-gray-400 bg-gray-100 dark:bg-gray-800 px-2 py-0.5 rounded-full">
            {tickets.length}
          </span>
        </div>

        {tickets.length === 0 ? (
          <div className="text-center py-8">
            <div className="w-14 h-14 bg-purple-100 dark:bg-purple-900/30 rounded-full flex items-center justify-center mx-auto mb-3">
              <QrCode className="w-7 h-7 text-purple-600" />
            </div>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">No registered events yet.</p>
            <Link to="/events" className="btn-primary text-xs py-2">
              Explore Events
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {tickets.map((ticket) => (
              <TicketCard
                key={ticket.registrationId}
                ticket={ticket}
                onViewTicket={setSelectedTicket}
              />
            ))}
          </div>
        )}

        {/* QR note */}
        <div className="mt-4 p-3 bg-purple-50 dark:bg-purple-900/20 rounded-xl flex gap-3 items-start">
          <QrCode className="w-5 h-5 text-purple-600 shrink-0 mt-0.5" />
          <p className="text-xs text-purple-700 dark:text-purple-300 leading-snug">
            Present your QR code at the venue entry for smooth verification.
          </p>
        </div>

        {/* View all button */}
        <Link
          to="/tickets"
          className="w-full mt-4 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold border border-purple-200 dark:border-purple-800 text-purple-600 dark:text-purple-400 hover:bg-purple-50 dark:hover:bg-purple-900/20 transition-colors"
        >
          View All Tickets
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      {selectedTicket && (
        <TicketModal ticket={selectedTicket} onClose={() => setSelectedTicket(null)} />
      )}
    </aside>
  );
}
