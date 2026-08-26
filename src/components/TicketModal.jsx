import { useState } from 'react';
import { X, Calendar, Clock, MapPin, Users, Download, CheckCircle, QrCode } from 'lucide-react';
import QRCodeTicket from './QRCodeTicket';
import { isCheckedIn, getProfile } from '../utils/storage';
import { getCurrentUser } from '../utils/auth';

export default function TicketModal({ ticket, onClose }) {
  const checkedIn = isCheckedIn(ticket.registrationId);
  const profile = getProfile();
  const currentUser = getCurrentUser();

  // Prefer currently logged-in student's real name
  const studentName = currentUser?.name || profile?.name || ticket?.studentName || 'Student Participant';
  const studentId = currentUser?.studentId || profile?.studentId || ticket?.studentId || 'CH2026ST1027';

  function handlePrint() {
    window.print();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" aria-modal="true" role="dialog">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />

      <div className="relative bg-white dark:bg-gray-900 rounded-3xl shadow-2xl w-full max-w-md overflow-hidden animate-bounce-in">
        {/* Header */}
        <div className="bg-gradient-to-r from-[#05091B] to-gray-900 px-6 py-5 flex items-center justify-between no-print">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-purple-600 to-blue-600 flex items-center justify-center">
              <Calendar className="w-4 h-4 text-white" />
            </div>
            <div>
              <p className="text-white font-bold text-sm leading-tight">CampusHub</p>
              <p className="text-gray-400 text-[10px]">Campus Event Portal</p>
            </div>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-white transition-colors" aria-label="Close">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Ticket body */}
        <div className="p-6">
          {/* Status */}
          <div className="flex items-center justify-between mb-4">
            <span className={`flex items-center gap-1.5 text-sm font-semibold px-3 py-1 rounded-full ${
              checkedIn
                ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                : 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400'
            }`}>
              {checkedIn ? <CheckCircle className="w-4 h-4" /> : <QrCode className="w-4 h-4" />}
              {checkedIn ? 'Checked-in' : 'Registered'}
            </span>
            <span className="text-xs text-gray-400 font-mono">{ticket.registrationId}</span>
          </div>

          {/* Event name */}
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4 leading-tight">
            {ticket.eventTitle}
          </h2>

          {/* Details */}
          <div className="space-y-2.5 mb-5">
            <DetailRow icon={Calendar} label="Date" value={ticket.eventDisplayDate} />
            <DetailRow icon={Clock} label="Time" value={ticket.eventTime} />
            <DetailRow icon={MapPin} label="Venue" value={ticket.eventVenue} />
            <DetailRow icon={Users} label="Organizer" value={ticket.eventOrganizer} />
            <DetailRow icon={Users} label="Student" value={studentName} />
          </div>

          {/* Divider with dashes */}
          <div className="border-t-2 border-dashed border-gray-200 dark:border-gray-700 my-5" />

          {/* QR */}
          <div className="flex justify-center">
            <QRCodeTicket
              registrationId={ticket.registrationId}
              eventId={ticket.eventId}
              studentId={studentId}
              size={140}
            />
          </div>

          <p className="text-center text-xs text-gray-400 dark:text-gray-500 mt-4 leading-snug">
            Present your QR code at the venue entry for smooth verification.
          </p>
        </div>

        {/* Footer actions */}
        <div className="px-6 pb-6 flex gap-3 no-print">
          <button
            onClick={handlePrint}
            className="flex-1 btn-primary text-sm py-2.5 justify-center"
          >
            <Download className="w-4 h-4" />
            Download / Print
          </button>
          <button onClick={onClose} className="flex-1 btn-secondary text-sm py-2.5 justify-center">
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

function DetailRow({ icon: Icon, label, value }) {
  return (
    <div className="flex items-center gap-3">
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
