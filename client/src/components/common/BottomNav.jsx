import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  Home, Briefcase, Users, ClipboardList, UserCircle, Video, TrendingUp, MapPin
} from 'lucide-react';

const BottomNav = () => {
  const { isAuthenticated, role } = useAuth();

  if (!isAuthenticated || !role) return null;

  const farmerLinks = [
    { to: '/farmer', label: 'Home', icon: Home, exact: true },
    { to: '/farmer/jobs', label: 'Jobs', icon: Briefcase },
    { to: '/farmer/laborers', label: 'Labour', icon: Users },
    { to: '/farmer/attendance', label: 'Attend.', icon: ClipboardList },
    { to: '/profile', label: 'Profile', icon: UserCircle },
  ];

  const laborLinks = [
    { to: '/labor', label: 'Home', icon: Home, exact: true },
    { to: '/labor/jobs', label: 'Find Work', icon: Briefcase },
    { to: '/labor/videos', label: 'Videos', icon: Video },
    { to: '/labor/attendance', label: 'Attend.', icon: ClipboardList },
    { to: '/profile', label: 'Profile', icon: UserCircle },
  ];

  const links = role === 'farmer' ? farmerLinks : laborLinks;

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-gray-100 shadow-lg safe-area-pb">
      <div className="max-w-lg mx-auto">
        <div className="flex items-center justify-around py-1">
          {links.map(({ to, label, icon: Icon, exact }) => (
            <NavLink
              key={to}
              to={to}
              end={exact}
              className={({ isActive }) =>
                `flex flex-col items-center gap-0.5 px-2 py-1 rounded-lg min-w-[56px] transition-all ${
                  isActive
                    ? 'text-leaf-600'
                    : 'text-gray-400 hover:text-gray-600'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <div className={`p-1 rounded-lg transition-all ${isActive ? 'bg-leaf-50' : ''}`}>
                    <Icon className={`w-5 h-5 ${isActive ? 'text-leaf-600' : 'text-gray-400'}`} />
                  </div>
                  <span className={`text-[10px] font-semibold ${isActive ? 'text-leaf-600' : 'text-gray-400'}`}>
                    {label}
                  </span>
                </>
              )}
            </NavLink>
          ))}
        </div>
      </div>
    </nav>
  );
};

export default BottomNav;
