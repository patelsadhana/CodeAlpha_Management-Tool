import Sidebar from './Sidebar';
import Navbar from './Navbar';
import { Outlet } from 'react-router-dom';

function Layout() {
  return (
    <div className="flex min-h-screen bg-slate-950/30 text-slate-900">
      <Sidebar />
      <div className="flex-1 flex flex-col bg-slate-50/90 backdrop-blur-sm">
        <Navbar />
        <main className="flex-1 overflow-auto px-6 py-6">
          <div className="mx-auto w-full max-w-6xl space-y-6">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}

export default Layout;
