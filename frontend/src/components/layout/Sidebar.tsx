import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  FolderKanban,
  Upload,
  Wand2,
  Server,
  User as UserIcon,
  LogOut,
} from 'lucide-react';
import useAuth from '../../hooks/useAuth';
import { API_URL } from '../../api/client';

interface Props {
  onCloseMobileMenu?: () => void;
}

export const Sidebar: React.FC<Props> = ({ onCloseMobileMenu }) => {
  const { user, logout } = useAuth();

  const navItems = [
    {
      label: 'Dashboard',
      path: '/dashboard',
      icon: LayoutDashboard,
    },
    {
      label: 'My Resumes',
      path: '/resumes',
      icon: FolderKanban,
    },
    {
      label: 'Upload Resume',
      path: '/resumes/upload',
      icon: Upload,
    },
    {
      label: 'Tailor Resume',
      path: '/resumes/tailor',
      icon: Wand2,
    },
  ];

  return (
    <aside className="w-64 bg-slate-950 border-r border-slate-800/80 flex flex-col justify-between h-[calc(100vh-57px)] sticky top-[57px] p-4 shrink-0">
      <div className="space-y-6">
        {/* Navigation links */}
        <nav className="space-y-1">
          <div className="px-3 pb-2 text-[10px] font-semibold tracking-wider text-slate-500 uppercase font-mono">
            Workspace
          </div>
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={onCloseMobileMenu}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-medium transition-colors ${
                    isActive
                      ? 'bg-sky-500/10 text-sky-400 font-semibold border border-sky-500/20'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
                  }`
                }
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>
      </div>

      {/* Footer / Server & User info */}
      <div className="pt-4 border-t border-slate-800/80 space-y-3">
        {/* Backend API Endpoint info */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-lg p-2.5 text-[11px]">
          <div className="flex items-center gap-1.5 text-slate-400 font-mono mb-1">
            <Server className="w-3 h-3 text-sky-400 shrink-0" />
            <span className="font-semibold text-slate-300">API Endpoint</span>
          </div>
          <div className="text-[10px] text-slate-500 font-mono truncate" title={API_URL}>
            {API_URL}
          </div>
        </div>

        {/* User Card */}
        {user && (
          <div className="flex items-center justify-between bg-slate-900 border border-slate-800 p-2.5 rounded-lg">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-7 h-7 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-300 shrink-0">
                <UserIcon className="w-3.5 h-3.5" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-slate-200 truncate">{user.username}</p>
                <p className="text-[10px] text-slate-500 font-mono">Authenticated</p>
              </div>
            </div>
            <button
              onClick={logout}
              className="text-slate-400 hover:text-rose-400 p-1 rounded hover:bg-slate-800 transition-colors"
              title="Sign Out"
              aria-label="Sign Out"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>
    </aside>
  );
};
