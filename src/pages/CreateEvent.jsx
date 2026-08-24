import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { PlusCircle, Save, X, ArrowLeft } from 'lucide-react';
import { eventsData, CATEGORIES } from '../data/events';
import { getCustomEvents, saveCustomEvent } from '../utils/storage';
import { generateEventId } from '../utils/registration';

const STATUSES = ['upcoming', 'ongoing', 'completed', 'cancelled'];

const EMPTY_FORM = {
  title: '',
  category: 'Technical',
  date: '',
  time: '',
  venue: '',
  organizer: '',
  organizerEmail: '',
  capacity: '',
  registrationDeadline: '',
  status: 'upcoming',
  description: '',
  tags: '',
};

export default function CreateEvent({ addToast }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = !!id;

  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (isEdit) {
      const allEvents = [...eventsData, ...getCustomEvents()];
      const ev = allEvents.find((e) => e.id === id);
      if (ev) {
        setForm({
          title: ev.title || '',
          category: ev.category || 'Technical',
          date: ev.date || '',
          time: ev.time || '',
          venue: ev.venue || '',
          organizer: ev.organizer || '',
          organizerEmail: ev.organizerEmail || '',
          capacity: String(ev.capacity || ''),
          registrationDeadline: ev.registrationDeadline || '',
          status: ev.status || 'upcoming',
          description: ev.description || '',
          tags: (ev.tags || []).join(', '),
        });
      }
    }
  }, [id, isEdit]);

  function set(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
    if (errors[field]) setErrors((e) => ({ ...e, [field]: '' }));
  }

  function validate() {
    const e = {};
    if (!form.title.trim()) e.title = 'Title is required';
    if (!form.date) e.date = 'Date is required';
    if (!form.time) e.time = 'Time is required';
    if (!form.venue.trim()) e.venue = 'Venue is required';
    if (!form.organizer.trim()) e.organizer = 'Organizer name is required';
    if (!form.capacity || isNaN(Number(form.capacity)) || Number(form.capacity) < 1)
      e.capacity = 'Enter a valid capacity (min 1)';
    if (!form.registrationDeadline) e.registrationDeadline = 'Registration deadline is required';
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!validate()) {
      addToast({ type: 'error', message: 'Please fix the errors before saving.' });
      return;
    }

    const dateObj = new Date(form.date);
    const displayDate = dateObj.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });

    const eventData = {
      id: isEdit ? id : generateEventId(),
      title: form.title.trim(),
      category: form.category,
      date: form.date,
      displayDate,
      time: form.time,
      venue: form.venue.trim(),
      organizer: form.organizer.trim(),
      organizerEmail: form.organizerEmail.trim(),
      capacity: Number(form.capacity),
      registered: 0,
      registrationDeadline: form.registrationDeadline,
      status: form.status,
      description: form.description.trim(),
      tags: form.tags.split(',').map((t) => t.trim()).filter(Boolean),
      image: null,
      fallbackImage: null,
      color: '#7C3AED',
      attendees: 0,
    };

    saveCustomEvent(eventData);
    addToast({
      type: 'success',
      title: isEdit ? 'Event Updated!' : 'Event Created!',
      message: `"${eventData.title}" has been ${isEdit ? 'updated' : 'created'} successfully.`,
    });
    navigate('/organizer/events');
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="flex items-center gap-3 mb-6">
        <button
          onClick={() => navigate(-1)}
          className="p-2 rounded-xl text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <PlusCircle className="w-6 h-6 text-purple-600" />
            {isEdit ? 'Edit Event' : 'Create Event'}
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {isEdit ? 'Modify event details below.' : 'Fill in the details to create a new campus event.'}
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="card p-6 space-y-5" noValidate>
        {/* Title */}
        <FormGroup label="Event Title" error={errors.title} required>
          <input className="input" value={form.title} onChange={(e) => set('title', e.target.value)} placeholder="e.g. HackFest 2025" />
        </FormGroup>

        {/* Category + Status */}
        <div className="grid grid-cols-2 gap-4">
          <FormGroup label="Category" required>
            <select className="input" value={form.category} onChange={(e) => set('category', e.target.value)}>
              {CATEGORIES.filter(c => c !== 'All').map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </FormGroup>
          <FormGroup label="Status">
            <select className="input" value={form.status} onChange={(e) => set('status', e.target.value)}>
              {STATUSES.map((s) => (
                <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
              ))}
            </select>
          </FormGroup>
        </div>

        {/* Date + Time */}
        <div className="grid grid-cols-2 gap-4">
          <FormGroup label="Event Date" error={errors.date} required>
            <input className="input" type="date" value={form.date} onChange={(e) => set('date', e.target.value)} />
          </FormGroup>
          <FormGroup label="Event Time" error={errors.time} required>
            <input className="input" type="time" value={form.time} onChange={(e) => set('time', e.target.value)} />
          </FormGroup>
        </div>

        {/* Venue */}
        <FormGroup label="Venue" error={errors.venue} required>
          <input className="input" value={form.venue} onChange={(e) => set('venue', e.target.value)} placeholder="e.g. Main Auditorium, Block A" />
        </FormGroup>

        {/* Organizer */}
        <div className="grid grid-cols-2 gap-4">
          <FormGroup label="Organizer Name" error={errors.organizer} required>
            <input className="input" value={form.organizer} onChange={(e) => set('organizer', e.target.value)} placeholder="Club / Department name" />
          </FormGroup>
          <FormGroup label="Organizer Email">
            <input className="input" type="email" value={form.organizerEmail} onChange={(e) => set('organizerEmail', e.target.value)} placeholder="org@college.edu" />
          </FormGroup>
        </div>

        {/* Capacity + Deadline */}
        <div className="grid grid-cols-2 gap-4">
          <FormGroup label="Capacity" error={errors.capacity} required>
            <input className="input" type="number" min="1" value={form.capacity} onChange={(e) => set('capacity', e.target.value)} placeholder="e.g. 200" />
          </FormGroup>
          <FormGroup label="Registration Deadline" error={errors.registrationDeadline} required>
            <input className="input" type="date" value={form.registrationDeadline} onChange={(e) => set('registrationDeadline', e.target.value)} />
          </FormGroup>
        </div>

        {/* Tags */}
        <FormGroup label="Tags (comma-separated)">
          <input className="input" value={form.tags} onChange={(e) => set('tags', e.target.value)} placeholder="e.g. hackathon, coding, prizes" />
        </FormGroup>

        {/* Description */}
        <FormGroup label="Description">
          <textarea
            className="input min-h-[100px] resize-y"
            value={form.description}
            onChange={(e) => set('description', e.target.value)}
            placeholder="Describe the event, rules, prizes, etc."
          />
        </FormGroup>

        {/* Actions */}
        <div className="flex gap-3 pt-2">
          <button type="submit" className="btn-primary">
            <Save className="w-4 h-4" /> {isEdit ? 'Update Event' : 'Create Event'}
          </button>
          <button type="button" onClick={() => navigate(-1)} className="btn-secondary">
            <X className="w-4 h-4" /> Cancel
          </button>
        </div>
      </form>
    </div>
  );
}

function FormGroup({ label, error, required, children }) {
  return (
    <div>
      <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
        {label}{required && <span className="text-red-500 ml-0.5">*</span>}
      </label>
      {children}
      {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
    </div>
  );
}
