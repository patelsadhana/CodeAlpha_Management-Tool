import { NavLink } from 'react-router-dom';
import { useState } from 'react';

const links = [
  { to: '/', label: 'Dashboard', icon: '📊' },
  { to: '/tasks', label: 'My Tasks', icon: '🗂️' },
  { to: '/projects', label: 'Projects', icon: '🏗️' },
  { to: '/team', label: 'Team', icon: '👥' },
  { to: '/notifications', label: 'Notifications', icon: '🔔' },
];

function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const linkClass = ({ isActive }) =>
    `flex items-center gap-3 px-3 py-2 rounded-2xl transition ${
      isActive ? 'bg-slate-200 text-slate-900 font-semibold' : 'text-slate-600 hover:bg-slate-100'
    }`;

  return (
    <aside
      className={`${
        collapsed ? 'w-20' : 'w-72'
      } flex flex-col bg-white/90 border-r border-white/40 backdrop-blur-xl shadow-panel transition-all duration-300`}
    >
      <div className="px-6 py-5 flex items-center justify-between">
        <span className="text-lg font-semibold tracking-[0.15em] text-slate-900 uppercase">
          {collapsed ? 'R' : 'Rsana'}
        </span>
        <button
          onClick={() => setCollapsed((prev) => !prev)}
          className="p-1 rounded-xl bg-slate-100 text-slate-600 hover:bg-slate-200"
          aria-label="Toggle sidebar"
        >
          {collapsed ? '➤' : '«'}
        </button>
      </div>

      <nav className="mt-4 flex flex-col gap-1 px-3">
        {links.map((link) => (
          <NavLink to={link.to} key={link.to} className={linkClass}>
            <span className="text-lg">{link.icon}</span>
            {!collapsed && link.label}
          </NavLink>
        ))}
      </nav>

      <div className="mt-auto px-6 pb-6">
        <div className="text-xs uppercase tracking-[0.3em] text-slate-400 mb-2">{collapsed ? 'Team' : 'Active now'}</div>
        <div className="flex items-center gap-3">
          <div className="flex -space-x-2">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-sky-400 text-white text-xs">
              AL
            </span>
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-emerald-400 text-white text-xs">
              MK
            </span>
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-amber-400 text-white text-xs">
              ZT
            </span>
          </div>
          {!collapsed && <span className="text-sm text-slate-500">+18 members</span>}
        </div>
      </div>
    </aside>
  );
}

export default Sidebar;
