import { LayoutDashboard, Calendar, Users, TrendingUp, Activity } from 'lucide-react';
import { Link } from 'react-router-dom';
import StatsCard from '../components/StatsCard';
import { mockAnalyticsData } from '../data/mockAnalytics';
import { eventsData } from '../data/events';
import { getCustomEvents, getTickets } from '../utils/storage';

export default function OrganizerDashboard() {
  const allEvents = [...eventsData, ...getCustomEvents()];
  const tickets = getTickets();
  const { stats } = mockAnalyticsData;

  const STATS = [
    {
      icon: Calendar,
      iconBg: 'bg-blue-100 dark:bg-blue-900/30',
      iconColor: 'text-blue-600',
      label: 'Total Events',
      value: stats.totalEvents,
      trend: 12,
      trendLabel: 'vs last month',
    },
    {
      icon: Users,
      iconBg: 'bg-purple-100 dark:bg-purple-900/30',
      iconColor: 'text-purple-600',
      label: 'Total Registrations',
      value: stats.totalRegistrations,
      trend: 8,
      trendLabel: 'vs last month',
    },
    {
      icon: Activity,
      iconBg: 'bg-green-100 dark:bg-green-900/30',
      iconColor: 'text-green-600',
      label: 'Total Attendance',
      value: stats.totalAttendance,
      trend: 5,
      trendLabel: 'avg attendance rate',
    },
    {
      icon: TrendingUp,
      iconBg: 'bg-orange-100 dark:bg-orange-900/30',
      iconColor: 'text-orange-600',
      label: 'Upcoming Events',
      value: stats.upcomingEvents,
      subtitle: 'Next 30 days',
    },
  ];

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
          <LayoutDashboard className="w-6 h-6 text-purple-600" />
          Organizer Dashboard
        </h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">
          Manage your campus events, registrations and attendance.
        </p>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {STATS.map((s) => (
          <StatsCard key={s.label} {...s} />
        ))}
      </div>

      {/* Quick actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <QuickAction
          title="Create New Event"
          desc="Add a new campus event for students to register."
          to="/organizer/create-event"
          color="from-purple-600 to-blue-600"
          emoji="🎉"
        />
        <QuickAction
          title="Verify Participant"
          desc="Scan QR codes or search registration IDs."
          to="/organizer/verify"
          color="from-green-600 to-teal-600"
          emoji="✅"
        />
        <QuickAction
          title="View Analytics"
          desc="See charts, trends, and registration insights."
          to="/organizer/analytics"
          color="from-orange-500 to-red-500"
          emoji="📊"
        />
      </div>

      {/* Recent events table */}
      <div className="card p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold text-gray-900 dark:text-white">Recent Events</h3>
          <Link to="/organizer/events" className="text-sm text-purple-600 hover:text-purple-700 font-medium">
            View All →
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 dark:border-gray-800">
                <th className="text-left py-2 px-3 text-gray-500 dark:text-gray-400 font-medium">Event</th>
                <th className="text-left py-2 px-3 text-gray-500 dark:text-gray-400 font-medium hidden sm:table-cell">Category</th>
                <th className="text-left py-2 px-3 text-gray-500 dark:text-gray-400 font-medium hidden md:table-cell">Date</th>
                <th className="text-right py-2 px-3 text-gray-500 dark:text-gray-400 font-medium">Registrations</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50 dark:divide-gray-800">
              {allEvents.slice(0, 5).map((e) => (
                <tr key={e.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                  <td className="py-3 px-3">
                    <p className="font-semibold text-gray-900 dark:text-white">{e.title}</p>
                    <p className="text-xs text-gray-400">{e.venue}</p>
                  </td>
                  <td className="py-3 px-3 hidden sm:table-cell">
                    <span className="badge bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400 text-[10px]">
                      {e.category}
                    </span>
                  </td>
                  <td className="py-3 px-3 text-gray-500 dark:text-gray-400 hidden md:table-cell">
                    {e.displayDate}
                  </td>
                  <td className="py-3 px-3 text-right">
                    <span className="font-semibold text-gray-900 dark:text-white">{e.registered}</span>
                    <span className="text-gray-400">/{e.capacity}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function QuickAction({ title, desc, to, color, emoji }) {
  return (
    <Link
      to={to}
      className={`card p-5 bg-gradient-to-br ${color} text-white hover:shadow-lg hover:-translate-y-0.5 transition-all block group`}
    >
      <div className="text-3xl mb-2">{emoji}</div>
      <h4 className="font-bold text-white mb-1">{title}</h4>
      <p className="text-white/80 text-sm">{desc}</p>
    </Link>
  );
}
