import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { logout } from '../../services/firebase.service';
import { getInitials } from '../../utils';
import toast from 'react-hot-toast';
import {
  Home, User, Briefcase, LogOut, Menu, X, Sprout, ChevronDown
} from 'lucide-react';

const Navbar = () => {
  const { isAuthenticated, dbUser, role } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = async () => {
    try {
      await logout();
      toast.success('Logged out successfully');
      navigate('/');
      setMenuOpen(false);
    } catch (error) {
      toast.error('Logout failed');
    }
  };

  const navLinks = isAuthenticated && role ? (
    role === 'farmer' ? [
      { to: '/farmer', label: 'Dashboard', icon: Home },
      { to: '/farmer/jobs', label: 'Jobs', icon: Briefcase },
      { to: '/farmer/laborers', label: 'Hire Labour', icon: User },
    ] : [
      { to: '/labor', label: 'Dashboard', icon: Home },
      { to: '/labor/jobs', label: 'Find Work', icon: Briefcase },
    ]
  ) : [];

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-green-100 shadow-sm">
      <div className="max-w-lg mx-auto px-4">
        <div className="flex items-center justify-between h-14">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2" onClick={() => setMenuOpen(false)}>
            <div className="w-8 h-8 bg-leaf-500 rounded-lg flex items-center justify-center">
              <Sprout className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="font-black text-leaf-700 text-lg leading-none">Kisan</span>
              <span className="font-black text-earth-500 text-lg leading-none">Setu</span>
            </div>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden sm:flex items-center gap-1">
            {navLinks.map(({ to, label }) => (
              <Link
                key={to}
                to={to}
                className={`px-3 py-1.5 rounded-lg text-sm font-semibold transition-colors ${
                  location.pathname === to
                    ? 'bg-leaf-50 text-leaf-700'
                    : 'text-gray-600 hover:text-leaf-600 hover:bg-gray-50'
                }`}
              >
                {label}
              </Link>
            ))}
          </nav>

          {/* Right side */}
          <div className="flex items-center gap-2">
            {isAuthenticated ? (
              <div className="relative">
                <button
                  onClick={() => setMenuOpen(!menuOpen)}
                  className="flex items-center gap-2 bg-gray-50 rounded-xl px-3 py-1.5 border border-gray-100"
                >
                  <div className="w-7 h-7 rounded-full bg-leaf-500 flex items-center justify-center text-white text-xs font-bold">
                    {getInitials(dbUser?.name || 'U')}
                  </div>
                  <span className="text-sm font-semibold text-gray-700 hidden sm:block max-w-[80px] truncate">
                    {dbUser?.name?.split(' ')[0] || 'User'}
                  </span>
                  <ChevronDown className="w-3 h-3 text-gray-400" />
                </button>

                {menuOpen && (
                  <>
                    <div className="fixed inset-0 z-10" onClick={() => setMenuOpen(false)} />
                    <div className="absolute right-0 top-full mt-1 w-48 bg-white rounded-xl shadow-lg border border-gray-100 z-20 py-1 animate-slide-up">
                      <div className="px-3 py-2 border-b border-gray-50">
                        <p className="font-bold text-gray-800 text-sm">{dbUser?.name}</p>
                        <p className="text-xs text-gray-500 capitalize">{dbUser?.role || 'No role'}</p>
                      </div>
                      {/* Mobile nav links */}
                      <div className="sm:hidden">
                        {navLinks.map(({ to, label, icon: Icon }) => (
                          <Link
                            key={to}
                            to={to}
                            onClick={() => setMenuOpen(false)}
                            className="flex items-center gap-2 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50"
                          >
                            <Icon className="w-4 h-4" />
                            {label}
                          </Link>
                        ))}
                        <div className="border-t border-gray-50 mt-1" />
                      </div>
                      <Link
                        to="/profile"
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-2 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50"
                      >
                        <User className="w-4 h-4" />
                        Profile
                      </Link>
                      <button
                        onClick={handleLogout}
                        className="flex items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50 w-full text-left"
                      >
                        <LogOut className="w-4 h-4" />
                        Logout
                      </button>
                    </div>
                  </>
                )}
              </div>
            ) : (
              <Link to="/login" className="btn-primary py-2 px-4 text-sm">
                Login
              </Link>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
