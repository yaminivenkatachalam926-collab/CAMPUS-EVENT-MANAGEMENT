import { useState } from 'react';
import { Search, CheckCircle, UserCheck, AlertCircle, ScanLine, Loader } from 'lucide-react';
import { api } from '../utils/api';

export default function VerifyParticipant({ addToast }) {
  const [query, setQuery] = useState('');
  const [result, setResult] = useState(null);
  const [notFound, setNotFound] = useState(false);
  const [loading, setLoading] = useState(false);
  const [marking, setMarking] = useState(false);

  async function handleSearch(e) {
    e.preventDefault();
    const q = query.trim();
    if (!q) return;

    setLoading(true);
    setResult(null);
    setNotFound(false);

    try {
      const data = await api.get(`/registrations/verify/${encodeURIComponent(q)}`);
      setResult(data.registration);
      setNotFound(false);
    } catch (err) {
      setResult(null);
      setNotFound(true);
    } finally {
      setLoading(false);
    }
  }

  async function handleMarkAttendance() {
    if (!result) return;
    setMarking(true);
    try {
      await api.patch(`/registrations/${result.registrationId}/checkin`, {});
      setResult((r) => ({ ...r, checkedIn: true }));
      addToast({
        type: 'success',
        title: 'Attendance Marked!',
        message: `${result.studentName} has been checked in for "${result.eventTitle}".`,
      });
    } catch (err) {
      addToast({ type: 'error', message: err.message || 'Failed to mark attendance.' });
    } finally {
      setMarking(false);
    }
  }

  const checkedIn = result?.checkedIn;

  return (
    <div className="max-w-xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
          <ScanLine className="w-6 h-6 text-purple-600" />
          Verify Participant
        </h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">
          Enter a Registration ID to find and verify a participant.
        </p>
      </div>

      {/* Search form */}
      <form onSubmit={handleSearch} className="card p-5 mb-6">
        <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
          Registration ID
        </label>
        <div className="flex gap-2">
          <input
            className="input flex-1"
            value={query}
            onChange={(e) => { setQuery(e.target.value); setResult(null); setNotFound(false); }}
            placeholder="e.g. CH-EVT-20251015-1234"
          />
          <button type="submit" disabled={loading} className="btn-primary shrink-0">
            {loading
              ? <Loader className="w-4 h-4 animate-spin" />
              : <Search className="w-4 h-4" />
            }
            {loading ? 'Searching...' : 'Search'}
          </button>
        </div>
      </form>

      {/* Not found */}
      {notFound && (
        <div className="card p-6 flex items-center gap-4 border border-red-100 dark:border-red-900/30">
          <div className="w-12 h-12 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center shrink-0">
            <AlertCircle className="w-6 h-6 text-red-600" />
          </div>
          <div>
            <p className="font-bold text-red-700 dark:text-red-400">Registration Not Found</p>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
              No registration found for "<span className="font-mono">{query}</span>". Please check and try again.
            </p>
          </div>
        </div>
      )}

      {/* Result card */}
      {result && (
        <div className={`card p-6 border-2 ${checkedIn ? 'border-green-400 dark:border-green-600' : 'border-purple-400 dark:border-purple-600'}`}>
          {/* Status banner */}
          <div className={`flex items-center gap-2 px-4 py-2.5 rounded-xl mb-5 ${
            checkedIn
              ? 'bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400'
              : 'bg-purple-50 dark:bg-purple-900/20 text-purple-700 dark:text-purple-400'
          }`}>
            {checkedIn
              ? <><CheckCircle className="w-5 h-5" /> <span className="font-bold">Already Checked In</span></>
              : <><UserCheck className="w-5 h-5" /> <span className="font-bold">Registration Valid – Pending Check-in</span></>
            }
          </div>

          {/* Participant details */}
          <div className="space-y-3 mb-5">
            <DetailRow label="Student Name" value={result.studentName || result.user?.name} />
            <DetailRow label="Student ID" value={result.studentId || result.user?.studentId} />
            <DetailRow label="Registration ID" value={result.registrationId} mono />
            <DetailRow label="Event" value={result.eventTitle || result.event?.title} />
            <DetailRow label="Event Date" value={result.eventDisplayDate || result.event?.displayDate} />
            <DetailRow label="Venue" value={result.eventVenue || result.event?.venue} />
            <DetailRow
              label="Registered On"
              value={new Date(result.createdAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}
            />
          </div>

          {!checkedIn && (
            <button
              onClick={handleMarkAttendance}
              disabled={marking}
              className="btn-primary w-full justify-center"
            >
              {marking
                ? <><Loader className="w-4 h-4 animate-spin" /> Marking...</>
                : <><CheckCircle className="w-4 h-4" /> Mark Attendance</>
              }
            </button>
          )}
        </div>
      )}

      {/* Tips */}
      <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-2xl text-sm text-blue-700 dark:text-blue-300 border border-blue-100 dark:border-blue-800">
        <p className="font-semibold mb-1">💡 Tips</p>
        <ul className="list-disc list-inside space-y-1 text-blue-600 dark:text-blue-400">
          <li>Ask students to show their QR ticket on the My Tickets page</li>
          <li>Each registration can only be checked in once</li>
          <li>Data is stored in real-time in the database</li>
        </ul>
      </div>
    </div>
  );
}

function DetailRow({ label, value, mono }) {
  return (
    <div className="flex gap-3 items-start py-1.5 border-b border-gray-50 dark:border-gray-800/60 last:border-0">
      <span className="text-xs text-gray-400 dark:text-gray-500 uppercase tracking-wide w-32 shrink-0 pt-0.5">{label}</span>
      <span className={`text-sm font-semibold text-gray-900 dark:text-white ${mono ? 'font-mono text-purple-600 dark:text-purple-400' : ''}`}>
        {value || '—'}
      </span>
    </div>
  );
}
