import { useContext, useState } from 'react';
import { NotificationContext } from '../context/NotificationContext';

function NotificationDropdown({ count }) {
  const { notifications, markRead } = useContext(NotificationContext);
  const [open, setOpen] = useState(false);
  const unread = count ?? notifications.filter((n) => !n.isRead).length;

  const toggle = () => setOpen((prev) => !prev);

  const handleClick = (n) => {
    markRead(n._id);
    if (n.link) window.location.href = n.link;
  };

  return (
    <div className="relative">
      <button
        onClick={toggle}
        className="relative inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-slate-200 bg-white/80 text-xl shadow-sm"
        aria-label="Toggle notifications"
      >
        🔔
        {unread > 0 && (
          <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-xs font-semibold text-white">
            {unread}
          </span>
        )}
      </button>
      {open && (
        <div className="absolute right-0 mt-3 w-80 glass-panel z-20 border border-slate-200 shadow-lg">
          <div className="flex items-center justify-between border-b border-white/30 px-4 py-3">
            <span className="text-sm font-semibold">Notifications</span>
            <span className="text-xs text-slate-500">{unread} unread</span>
          </div>
          <div className="max-h-56 overflow-y-auto">
            {notifications.length === 0 ? (
              <div className="p-4 text-sm text-slate-500">No notifications yet</div>
            ) : (
              notifications.map((n) => (
                <button
                  key={n._id}
                  onClick={() => handleClick(n)}
                  className={`w-full px-4 py-3 text-left text-sm transition ${n.isRead ? 'text-slate-500' : 'font-semibold text-slate-900'} hover:bg-slate-50`}
                >
                  {n.message}
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default NotificationDropdown;
