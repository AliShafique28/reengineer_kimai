import { Link, useLocation } from 'react-router-dom';
import useAuthStore from '../store/authStore';

const navItems = [
  { path: '/dashboard', label: 'Dashboard', icon: '📊' },
  { path: '/time-entries', label: 'Time Entries', icon: '⏱️' },
  { path: '/projects', label: 'Projects', icon: '📁' },
  { path: '/customers', label: 'Customers', icon: '👥' },
];

const adminItems = [
  { path: '/users', label: 'Users', icon: '👤' },
];

const Sidebar = () => {
  const location = useLocation();
  const { user } = useAuthStore();

  const isActive = (path) => location.pathname === path;

  return (
    <aside className="w-64 bg-dark-800 border-r border-slate-700/50 flex flex-col min-h-screen">
      {/* Logo */}
      <div className="p-6 border-b border-slate-700/50">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-primary-600 rounded-xl flex items-center justify-center text-white font-bold text-lg shadow-lg shadow-primary-900/40">
            K
          </div>
          <div>
            <h1 className="text-white font-bold text-lg leading-none">Kimai</h1>
            <p className="text-slate-400 text-xs">MERN Edition</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-1">
        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider px-3 mb-3">
          Main
        </p>
        {navItems.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
              isActive(item.path)
                ? 'bg-primary-600 text-white shadow-lg shadow-primary-900/30'
                : 'text-slate-400 hover:text-white hover:bg-dark-700'
            }`}
          >
            <span className="text-base">{item.icon}</span>
            {item.label}
          </Link>
        ))}

        {/* Admin section */}
        {user?.role === 'admin' && (
          <>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider px-3 mt-5 mb-3">
              Admin
            </p>
            {adminItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                  isActive(item.path)
                    ? 'bg-primary-600 text-white shadow-lg shadow-primary-900/30'
                    : 'text-slate-400 hover:text-white hover:bg-dark-700'
                }`}
              >
                <span className="text-base">{item.icon}</span>
                {item.label}
              </Link>
            ))}
          </>
        )}
      </nav>

      {/* User info */}
      <div className="p-4 border-t border-slate-700/50">
        <div className="flex items-center gap-3 px-3 py-2">
          <div className="w-8 h-8 bg-gradient-to-br from-primary-500 to-primary-700 rounded-full flex items-center justify-center text-white text-sm font-semibold flex-shrink-0">
            {user?.name?.[0]?.toUpperCase()}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-medium text-white truncate">{user?.name}</p>
            <p className="text-xs text-slate-400 capitalize">{user?.role}</p>
          </div>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
