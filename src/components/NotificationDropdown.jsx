import { useRef, useEffect } from 'react';
import { Bell, CheckCircle, AlertCircle, Clock, Info, Plus, Check } from 'lucide-react';
import { notificationsData } from '../data/notifications';
import { markAllNotificationsRead, markNotificationRead } from '../utils/storage';

const ICON_MAP = {
  CheckCircle,
  AlertCircle,
  Clock,
  Info,
  Plus,
};

const TYPE_COLORS = {
  success: 'text-green-500 bg-green-100 dark:bg-green-900/30',
  warning: 'text-yellow-500 bg-yellow-100 dark:bg-yellow-900/30',
  info: 'text-blue-500 bg-blue-100 dark:bg-blue-900/30',
  error: 'text-red-500 bg-red-100 dark:bg-red-900/30',
};

export default function NotificationDropdown({ isOpen, onToggle, onClose, readState, onRead, onReadAll }) {
  const ref = useRef(null);

  useEffect(() => {
    function handler(e) {
      if (ref.current && !ref.current.contains(e.target)) onClose();
    }
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [onClose]);

  const unreadCount = notificationsData.filter((n) => !readState[n.id] && !n.read).length;

  function handleReadAll() {
    const ids = notificationsData.map((n) => n.id);
    markAllNotificationsRead(ids);
    onReadAll(ids);
  }

  function handleRead(id) {
    markNotificationRead(id);
    onRead(id);
  }

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={onToggle}
        className="relative p-2 rounded-xl hover:bg-white/10 transition-colors"
        aria-label="Notifications"
        aria-expanded={isOpen}
      >
        <Bell className="w-5 h-5 text-gray-300" />
        {unreadCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 top-full mt-2 w-80 bg-white dark:bg-gray-900 rounded-2xl shadow-2xl border border-gray-100 dark:border-gray-800 z-50 animate-fade-in overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 dark:border-gray-800">
            <h3 className="font-bold text-gray-900 dark:text-white text-sm">Notifications</h3>
            {unreadCount > 0 && (
              <button
                onClick={handleReadAll}
                className="text-xs text-purple-600 hover:text-purple-700 font-medium flex items-center gap-1"
              >
                <Check className="w-3 h-3" />
                Mark all read
              </button>
            )}
          </div>

          <div className="max-h-96 overflow-y-auto divide-y divide-gray-50 dark:divide-gray-800">
            {notificationsData.map((n) => {
              const isRead = readState[n.id] || n.read;
              const IconComp = ICON_MAP[n.icon] || Info;
              const colorClass = TYPE_COLORS[n.type] || TYPE_COLORS.info;

              return (
                <button
                  key={n.id}
                  onClick={() => handleRead(n.id)}
                  className={`w-full flex items-start gap-3 p-4 text-left transition-colors ${
                    isRead
                      ? 'bg-white dark:bg-gray-900 opacity-60'
                      : 'bg-purple-50/50 dark:bg-purple-900/10 hover:bg-gray-50 dark:hover:bg-gray-800'
                  }`}
                >
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${colorClass}`}>
                    <IconComp className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-gray-900 dark:text-white">{n.title}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5 leading-snug">{n.message}</p>
                    <p className="text-[11px] text-gray-400 mt-1">{n.time}</p>
                  </div>
                  {!isRead && (
                    <div className="w-2 h-2 rounded-full bg-purple-600 mt-1.5 shrink-0" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
