import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Edit2, Trash2, Eye, Calendar, Users, MapPin } from 'lucide-react';
import ConfirmModal from '../components/ConfirmModal';
import { eventsData, CATEGORY_COLORS } from '../data/events';
import { getCustomEvents, deleteCustomEvent, getEventCount } from '../utils/storage';

export default function OrganizerEvents({ addToast }) {
  const [customEvents, setCustomEvents] = useState(getCustomEvents());
  const [deleteTarget, setDeleteTarget] = useState(null);

  const allEvents = [...eventsData, ...customEvents];

  function handleDelete() {
    deleteCustomEvent(deleteTarget.id);
    setCustomEvents(getCustomEvents());
    setDeleteTarget(null);
    addToast({ type: 'success', title: 'Event Deleted', message: `"${deleteTarget.title}" has been removed.` });
  }

  function statusBadge(status) {
    const map = {
      upcoming: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
      ongoing: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
      completed: 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400',
      cancelled: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
    };
    return map[status] || map.upcoming;
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <Calendar className="w-6 h-6 text-purple-600" />
            Manage Events
          </h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">{allEvents.length} total events</p>
        </div>
        <Link to="/organizer/create-event" className="btn-primary">
          <Plus className="w-4 h-4" /> Create Event
        </Link>
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50">
              <tr>
                <th className="text-left py-3 px-4 text-gray-500 dark:text-gray-400 font-medium">Event</th>
                <th className="text-left py-3 px-4 text-gray-500 dark:text-gray-400 font-medium hidden sm:table-cell">Category</th>
                <th className="text-left py-3 px-4 text-gray-500 dark:text-gray-400 font-medium hidden md:table-cell">Date</th>
                <th className="text-right py-3 px-4 text-gray-500 dark:text-gray-400 font-medium hidden lg:table-cell">Registered</th>
                <th className="text-left py-3 px-4 text-gray-500 dark:text-gray-400 font-medium hidden md:table-cell">Status</th>
                <th className="text-right py-3 px-4 text-gray-500 dark:text-gray-400 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50 dark:divide-gray-800/60">
              {allEvents.map((event) => {
                const count = getEventCount(event.id, event.registered);
                const isCustom = !eventsData.find((e) => e.id === event.id);
                return (
                  <tr key={event.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/30 transition-colors">
                    <td className="py-3 px-4">
                      <p className="font-semibold text-gray-900 dark:text-white line-clamp-1">{event.title}</p>
                      <p className="text-xs text-gray-400 flex items-center gap-1 mt-0.5">
                        <MapPin className="w-3 h-3" /> {event.venue}
                      </p>
                    </td>
                    <td className="py-3 px-4 hidden sm:table-cell">
                      <span className={`badge ${CATEGORY_COLORS[event.category] || 'bg-gray-100 text-gray-600'} text-[10px]`}>
                        {event.category}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-gray-500 dark:text-gray-400 hidden md:table-cell">
                      {event.displayDate}
                    </td>
                    <td className="py-3 px-4 text-right hidden lg:table-cell">
                      <div className="inline-flex items-center gap-1">
                        <Users className="w-3.5 h-3.5 text-gray-400" />
                        <span className="font-semibold text-gray-900 dark:text-white">{count}</span>
                        <span className="text-gray-400">/ {event.capacity}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4 hidden md:table-cell">
                      <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${statusBadge(event.status)}`}>
                        {event.status.charAt(0).toUpperCase() + event.status.slice(1)}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center justify-end gap-1">
                        <Link
                          to={`/event/${event.id}`}
                          className="p-1.5 rounded-lg text-gray-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors"
                          title="View"
                        >
                          <Eye className="w-4 h-4" />
                        </Link>
                        {isCustom && (
                          <>
                            <Link
                              to={`/organizer/edit-event/${event.id}`}
                              className="p-1.5 rounded-lg text-gray-400 hover:text-purple-600 hover:bg-purple-50 dark:hover:bg-purple-900/20 transition-colors"
                              title="Edit"
                            >
                              <Edit2 className="w-4 h-4" />
                            </Link>
                            <button
                              onClick={() => setDeleteTarget(event)}
                              className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                              title="Delete"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <ConfirmModal
        isOpen={!!deleteTarget}
        title="Delete Event"
        message={`Are you sure you want to delete "${deleteTarget?.title}"? This action cannot be undone.`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
        confirmText="Delete"
        confirmClass="btn-danger"
      />
    </div>
  );
}
