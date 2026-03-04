import { useContext, useMemo } from 'react';
import { NotificationContext } from '../context/NotificationContext';

function NotificationsPage() {
  const { notifications, markRead } = useContext(NotificationContext);

  const unreadCount = useMemo(
    () => notifications.filter((note) => !note.isRead).length,
    [notifications]
  );

  const handleClick = (note) => {
    markRead(note._id);
    if (note.link) {
      window.location.href = note.link;
    }
  };

  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-1">
        <p className="text-xs uppercase tracking-[0.3em] text-slate-400">Notifications</p>
        <h2 className="text-3xl font-semibold text-slate-900">Recent activity</h2>
        <p className="text-sm text-slate-500">
          {unreadCount} unread {unreadCount === 1 ? 'notification' : 'notifications'}.
        </p>
      </div>

      <div className="glass-panel space-y-3 p-6">
        {notifications.length === 0 && (
          <p className="text-sm text-slate-500">No notifications yet.</p>
        )}
        {notifications.map((note) => (
          <button
            key={note._id}
            onClick={() => handleClick(note)}
            className={`w-full rounded-2xl border px-4 py-3 text-left transition ${
              note.isRead ? 'border-slate-200 bg-white/80 text-slate-600' : 'border-slate-900 bg-slate-900/10 text-slate-900 font-semibold'
            }`}
          >
            <p className="text-sm">{note.message}</p>
            <p className="text-xs uppercase tracking-[0.3em] text-slate-400">{note.type}</p>
          </button>
        ))}
      </div>
    </section>
  );
}

export default NotificationsPage;
