import { BarChart2 } from 'lucide-react';
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';
import StatsCard from '../components/StatsCard';
import { mockAnalyticsData } from '../data/mockAnalytics';
import { Calendar, Users, Activity, TrendingUp } from 'lucide-react';

const PIE_COLORS = ['#7C3AED', '#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#EC4899'];

export default function Analytics() {
  const { registrationTrend, attendanceComparison, categoryDistribution, stats } = mockAnalyticsData;

  const STAT_CARDS = [
    { icon: Calendar, iconBg: 'bg-blue-100 dark:bg-blue-900/30', iconColor: 'text-blue-600', label: 'Total Events', value: stats.totalEvents, trend: 12 },
    { icon: Users, iconBg: 'bg-purple-100 dark:bg-purple-900/30', iconColor: 'text-purple-600', label: 'Registrations', value: stats.totalRegistrations, trend: 8 },
    { icon: Activity, iconBg: 'bg-green-100 dark:bg-green-900/30', iconColor: 'text-green-600', label: 'Attendance', value: stats.totalAttendance, trend: 5 },
    { icon: TrendingUp, iconBg: 'bg-orange-100 dark:bg-orange-900/30', iconColor: 'text-orange-600', label: 'Upcoming', value: stats.upcomingEvents, subtitle: 'Next 30 days' },
  ];

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
          <BarChart2 className="w-6 h-6 text-purple-600" />
          Analytics
        </h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">Overview of events, registrations, and attendance trends.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {STAT_CARDS.map((s) => <StatsCard key={s.label} {...s} />)}
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        {/* Registration Trend */}
        <div className="lg:col-span-2 card p-5">
          <h3 className="font-bold text-gray-900 dark:text-white mb-4">Registration Trend (2025)</h3>
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={registrationTrend} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" strokeOpacity={0.3} />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#9CA3AF' }} />
              <YAxis tick={{ fontSize: 11, fill: '#9CA3AF' }} />
              <Tooltip
                contentStyle={{ background: '#1F2937', border: '1px solid #374151', borderRadius: 8, color: '#F9FAFB' }}
              />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Line type="monotone" dataKey="registrations" stroke="#7C3AED" strokeWidth={2.5} dot={{ r: 4, fill: '#7C3AED' }} name="Registrations" />
              <Line type="monotone" dataKey="attendance" stroke="#10B981" strokeWidth={2.5} dot={{ r: 4, fill: '#10B981' }} name="Attendance" />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Category Distribution */}
        <div className="card p-5">
          <h3 className="font-bold text-gray-900 dark:text-white mb-4">Category Distribution</h3>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie
                data={categoryDistribution}
                cx="50%"
                cy="50%"
                innerRadius={50}
                outerRadius={80}
                paddingAngle={2}
                dataKey="value"
              >
                {categoryDistribution.map((_, i) => (
                  <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ background: '#1F2937', border: '1px solid #374151', borderRadius: 8, color: '#F9FAFB' }} />
            </PieChart>
          </ResponsiveContainer>
          <div className="grid grid-cols-2 gap-1 mt-2">
            {categoryDistribution.map((c, i) => (
              <div key={c.name} className="flex items-center gap-1.5 text-xs text-gray-600 dark:text-gray-400">
                <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: PIE_COLORS[i % PIE_COLORS.length] }} />
                {c.name}: {c.value}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Attendance Comparison */}
      <div className="card p-5">
        <h3 className="font-bold text-gray-900 dark:text-white mb-4">Event Attendance Comparison</h3>
        <ResponsiveContainer width="100%" height={260}>
          <BarChart data={attendanceComparison} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#374151" strokeOpacity={0.3} />
            <XAxis dataKey="event" tick={{ fontSize: 10, fill: '#9CA3AF' }} />
            <YAxis tick={{ fontSize: 11, fill: '#9CA3AF' }} />
            <Tooltip contentStyle={{ background: '#1F2937', border: '1px solid #374151', borderRadius: 8, color: '#F9FAFB' }} />
            <Legend wrapperStyle={{ fontSize: 12 }} />
            <Bar dataKey="registered" fill="#7C3AED" radius={[4, 4, 0, 0]} name="Registered" />
            <Bar dataKey="attended" fill="#10B981" radius={[4, 4, 0, 0]} name="Attended" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
