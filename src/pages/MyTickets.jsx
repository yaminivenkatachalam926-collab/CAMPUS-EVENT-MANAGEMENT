import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Ticket, QrCode, ArrowRight } from 'lucide-react';
import TicketCard from '../components/TicketCard';
import TicketModal from '../components/TicketModal';
import { TicketSkeleton } from '../components/LoadingSkeleton';
import { getTickets, isCheckedIn } from '../utils/storage';

export default function MyTickets() {
  const [loading, setLoading] = useState(true);
  const [tickets, setTickets] = useState([]);
  const [selectedTicket, setSelectedTicket] = useState(null);

  useEffect(() => {
    const t = setTimeout(() => {
      setTickets(getTickets());
      setLoading(false);
    }, 500);
    return () => clearTimeout(t);
  }, []);

  const checkedInCount = tickets.filter((t) => isCheckedIn(t.registrationId)).length;
  const pendingCount = tickets.length - checkedInCount;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <Ticket className="w-6 h-6 text-purple-600" />
            My Tickets
          </h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">
            All your event registrations and digital passes
          </p>
        </div>
        {tickets.length > 0 && (
          <div className="hidden sm:flex items-center gap-4">
            <StatBadge label="Total" value={tickets.length} color="purple" />
            <StatBadge label="Checked-in" value={checkedInCount} color="green" />
            <StatBadge label="Pending" value={pendingCount} color="gray" />
          </div>
        )}
      </div>

      {loading ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => <TicketSkeleton key={i} />)}
        </div>
      ) : tickets.length === 0 ? (
        <EmptyTickets />
      ) : (
        <div className="space-y-4">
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
      {tickets.length > 0 && (
        <div className="mt-8 p-4 bg-purple-50 dark:bg-purple-900/20 rounded-2xl flex gap-4 items-start border border-purple-100 dark:border-purple-800">
          <div className="w-10 h-10 bg-purple-100 dark:bg-purple-900/40 rounded-full flex items-center justify-center shrink-0">
            <QrCode className="w-5 h-5 text-purple-600" />
          </div>
          <div>
            <p className="font-semibold text-purple-900 dark:text-purple-200 text-sm">Venue Check-in</p>
            <p className="text-sm text-purple-700 dark:text-purple-300 mt-0.5">
              Present your QR code at the venue entry for smooth verification and check-in.
            </p>
          </div>
        </div>
      )}

      {selectedTicket && (
        <TicketModal ticket={selectedTicket} onClose={() => setSelectedTicket(null)} />
      )}
    </div>
  );
}

function StatBadge({ label, value, color }) {
  const colors = {
    purple: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400',
    green: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
    gray: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400',
  };
  return (
    <div className={`text-center px-4 py-2 rounded-xl ${colors[color]}`}>
      <p className="text-lg font-bold">{value}</p>
      <p className="text-xs">{label}</p>
    </div>
  );
}

function EmptyTickets() {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <div className="w-24 h-24 bg-purple-100 dark:bg-purple-900/30 rounded-full flex items-center justify-center mb-4">
        <Ticket className="w-10 h-10 text-purple-600" />
      </div>
      <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">No registered events yet</h3>
      <p className="text-gray-500 dark:text-gray-400 mb-6 max-w-xs">
        Register for exciting campus events to see your digital tickets here.
      </p>
      <Link to="/events" className="btn-primary">
        Explore Events <ArrowRight className="w-4 h-4" />
      </Link>
    </div>
  );
}
