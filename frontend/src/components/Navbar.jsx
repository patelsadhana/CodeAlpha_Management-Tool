import { useContext, useMemo } from 'react';
import { AuthContext } from '../context/AuthContext';
import { NotificationContext } from '../context/NotificationContext';
import { SearchContext } from '../context/SearchContext';
import { SocketContext } from '../context/SocketContext';
import NotificationDropdown from './NotificationDropdown';

function Navbar() {
  const { user, logout } = useContext(AuthContext);
  const { query, setQuery } = useContext(SearchContext);
  const { onlineUsers } = useContext(SocketContext);
  const { notifications } = useContext(NotificationContext);

  const initials = useMemo(() => {
    if (!user?.name) return 'RS';
    return user.name
      .split(' ')
      .map((part) => part[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();
  }, [user]);

  return (
    <header className="flex items-center justify-between gap-6 px-6 py-4 bg-white/80 border-b border-white/40 shadow-sm backdrop-blur-xl">
      <div className="flex-1 flex items-center gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.4em] text-slate-400">Workspace</p>
          <h1 className="text-lg font-semibold text-slate-900">Product Ops</h1>
        </div>
        <div className="relative w-full max-w-xl">
          <span className="absolute inset-y-0 left-4 flex items-center text-slate-400 text-sm">
            🔍
          </span>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="input-field pl-12"
            placeholder="Search tasks, projects, people..."
            aria-label="Global search"
          />
        </div>
      </div>

      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2 text-sm text-slate-500">
          <span className="text-xs uppercase tracking-[0.4em] text-slate-400">Online</span>
          <span className="text-lg font-semibold text-slate-900">{onlineUsers.length || 0}</span>
        </div>
        <NotificationDropdown count={notifications.filter((n) => !n.isRead).length} />
        <div className="flex items-center gap-3 rounded-2xl bg-slate-900/90 px-4 py-2 text-white shadow-md">
          <div className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-500 to-indigo-500 text-sm font-semibold">
            {initials}
          </div>
          <div className="flex flex-col text-left">
            <span className="text-sm font-semibold">{user?.name || 'Product Lead'}</span>
            <button onClick={logout} className="text-xs text-slate-200 hover:text-white">
              Sign out
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}

export default Navbar;
