import { useState } from 'react';
import { User, Mail, BookOpen, Hash, Building, Award, CheckCircle, Edit2, Save, X } from 'lucide-react';
import { getTickets, isCheckedIn } from '../utils/storage';
import { getCurrentUser, updateProfile } from '../utils/auth';

export default function Profile({ addToast }) {
  const [profile, setProfile] = useState(() => getCurrentUser() || {});
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(profile);

  const tickets = getTickets();
  const checkedIn = tickets.filter((t) => isCheckedIn(t.registrationId)).length;

  async function handleSave() {
    if (!draft.name.trim()) {
      addToast({ type: 'error', message: 'Name cannot be empty.' });
      return;
    }
    const result = await updateProfile({
      name: draft.name,
      department: draft.department,
      year: draft.year,
      studentId: draft.studentId,
    });
    if (result.success) {
      setProfile(result.user);
      setDraft(result.user);
      setEditing(false);
      addToast({ type: 'success', title: 'Profile Updated', message: 'Your profile has been saved successfully.' });
    } else {
      addToast({ type: 'error', message: result.error || 'Failed to update profile.' });
    }
  }

  function handleCancel() {
    setDraft(profile);
    setEditing(false);
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      {/* Profile header */}
      <div className="card overflow-hidden mb-6">
        <div className="h-24 bg-gradient-to-r from-purple-600 via-blue-600 to-indigo-600" />
        <div className="px-6 pb-6 -mt-12">
          <div className="flex flex-col sm:flex-row sm:items-end gap-4">
            <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-purple-500 to-blue-600 flex items-center justify-center text-white text-3xl font-bold shadow-lg border-4 border-white dark:border-gray-900 shrink-0">
              {(profile.name || 'K')[0]}
            </div>
            <div className="flex-1 min-w-0 pt-2 sm:pt-0">
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{profile.name}</h1>
              <p className="text-gray-500 dark:text-gray-400">{profile.role} · {profile.department}</p>
            </div>
            {!editing && (
              <button
                onClick={() => setEditing(true)}
                className="btn-secondary flex items-center gap-2 shrink-0"
              >
                <Edit2 className="w-4 h-4" /> Edit Profile
              </button>
            )}
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-4 mt-6">
            <StatBox label="Registered Events" value={tickets.length} color="purple" />
            <StatBox label="Checked-in" value={checkedIn} color="green" />
            <StatBox label="Upcoming" value={tickets.length - checkedIn} color="blue" />
          </div>
        </div>
      </div>

      {/* Profile fields */}
      <div className="card p-6">
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-5">Profile Information</h2>

        {editing ? (
          <div className="space-y-4">
            <Field label="Full Name" icon={User}>
              <input
                className="input"
                value={draft.name}
                onChange={(e) => setDraft((d) => ({ ...d, name: e.target.value }))}
              />
            </Field>
            <Field label="Email" icon={Mail}>
              <input
                className="input"
                type="email"
                value={draft.email}
                onChange={(e) => setDraft((d) => ({ ...d, email: e.target.value }))}
              />
            </Field>
            <Field label="Student ID" icon={Hash}>
              <input
                className="input"
                value={draft.studentId}
                onChange={(e) => setDraft((d) => ({ ...d, studentId: e.target.value }))}
              />
            </Field>
            <Field label="Department" icon={Building}>
              <input
                className="input"
                value={draft.department}
                onChange={(e) => setDraft((d) => ({ ...d, department: e.target.value }))}
              />
            </Field>
            <Field label="Year" icon={BookOpen}>
              <select
                className="input"
                value={draft.year}
                onChange={(e) => setDraft((d) => ({ ...d, year: e.target.value }))}
              >
                {['1st Year', '2nd Year', '3rd Year', '4th Year', 'PG 1st Year', 'PG 2nd Year'].map((y) => (
                  <option key={y} value={y}>{y}</option>
                ))}
              </select>
            </Field>
            <div className="flex gap-3 pt-2">
              <button onClick={handleSave} className="btn-primary">
                <Save className="w-4 h-4" /> Save Changes
              </button>
              <button onClick={handleCancel} className="btn-secondary">
                <X className="w-4 h-4" /> Cancel
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <ReadField icon={User} label="Full Name" value={profile.name} />
            <ReadField icon={Mail} label="Email" value={profile.email} />
            <ReadField icon={Hash} label="Student ID" value={profile.studentId} />
            <ReadField icon={Building} label="Department" value={profile.department} />
            <ReadField icon={BookOpen} label="Year" value={profile.year} />
          </div>
        )}
      </div>

      {/* Activity */}
      {tickets.length > 0 && (
        <div className="card p-6 mt-6">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Recent Activity</h2>
          <div className="space-y-3">
            {tickets.slice(0, 5).map((t) => (
              <div key={t.registrationId} className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-800/50 rounded-xl">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                  isCheckedIn(t.registrationId)
                    ? 'bg-green-100 dark:bg-green-900/30'
                    : 'bg-purple-100 dark:bg-purple-900/30'
                }`}>
                  {isCheckedIn(t.registrationId)
                    ? <CheckCircle className="w-4 h-4 text-green-600" />
                    : <Award className="w-4 h-4 text-purple-600" />
                  }
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">{t.eventTitle}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">{t.eventDisplayDate} · {t.registrationId}</p>
                </div>
                <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                  isCheckedIn(t.registrationId)
                    ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                    : 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400'
                }`}>
                  {isCheckedIn(t.registrationId) ? 'Checked-in' : 'Registered'}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function StatBox({ label, value, color }) {
  const colors = {
    purple: 'bg-purple-50 dark:bg-purple-900/20 text-purple-700 dark:text-purple-400',
    green: 'bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400',
    blue: 'bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400',
  };
  return (
    <div className={`rounded-xl p-3 text-center ${colors[color]}`}>
      <p className="text-2xl font-bold">{value}</p>
      <p className="text-xs mt-0.5 opacity-80">{label}</p>
    </div>
  );
}

function Field({ label, icon: Icon, children }) {
  return (
    <div>
      <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
        <Icon className="w-4 h-4 text-purple-500" />
        {label}
      </label>
      {children}
    </div>
  );
}

function ReadField({ icon: Icon, label, value }) {
  return (
    <div className="flex items-start gap-3 p-3 bg-gray-50 dark:bg-gray-800/50 rounded-xl">
      <div className="w-8 h-8 bg-purple-100 dark:bg-purple-900/30 rounded-lg flex items-center justify-center shrink-0">
        <Icon className="w-4 h-4 text-purple-600" />
      </div>
      <div>
        <p className="text-[11px] text-gray-400 dark:text-gray-500 uppercase tracking-wide">{label}</p>
        <p className="text-sm font-semibold text-gray-900 dark:text-white">{value}</p>
      </div>
    </div>
  );
}
