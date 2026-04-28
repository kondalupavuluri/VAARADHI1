import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import WeatherWidget from '../components/common/WeatherWidget';
import {
  Briefcase, Play, ClipboardList, BarChart3, MapPin, ChevronRight,
  Bell, Star, TrendingUp
} from 'lucide-react';

const serviceCards = [
  { to: '/labor/jobs', icon: Briefcase, label: 'Find Work', desc: 'Browse farm jobs', bg: 'bg-leaf-50', text: 'text-leaf-600' },
  { to: '/labor/market', icon: BarChart3, label: 'Market Demand', desc: 'Where work is needed', bg: 'bg-amber-50', text: 'text-amber-600' },
  { to: '/labor/videos', icon: Play, label: 'Skill Videos', desc: 'Learn & earn more', bg: 'bg-red-50', text: 'text-red-600' },
  { to: '/labor/centers', icon: MapPin, label: 'Training Centers', desc: 'Nearby training', bg: 'bg-blue-50', text: 'text-blue-600' },
  { to: '/labor/attendance', icon: ClipboardList, label: 'My Attendance', desc: 'Track your work days', bg: 'bg-purple-50', text: 'text-purple-600' },
  { to: '/profile', icon: Star, label: 'My Profile', desc: 'Update your skills', bg: 'bg-orange-50', text: 'text-orange-600' },
];

const LaborDashboard = () => {
  const { dbUser } = useAuth();
  const greeting = new Date().getHours() < 12 ? 'Good Morning' : new Date().getHours() < 17 ? 'Good Afternoon' : 'Good Evening';

  return (
    <div className="pb-24 animate-fade-in">
      {/* Header */}
      <div className="bg-gradient-to-br from-earth-600 to-earth-500 px-4 pt-6 pb-8 text-white">
        <div className="max-w-lg mx-auto">
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-white/70 text-xs font-semibold">{greeting} 👷</p>
              <h1 className="text-xl font-black">{dbUser?.name || 'Laborer'}</h1>
              <p className="text-white/60 text-xs mt-0.5">
                📍 {dbUser?.location?.state || 'India'}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button className="w-9 h-9 bg-white/20 rounded-xl flex items-center justify-center">
                <Bell className="w-5 h-5 text-white" />
              </button>
              <div className="w-9 h-9 bg-white/30 rounded-xl flex items-center justify-center">
                <span className="text-white font-bold text-sm">
                  {dbUser?.name?.charAt(0).toUpperCase() || 'L'}
                </span>
              </div>
            </div>
          </div>

          {/* Stats strip */}
          <div className="grid grid-cols-3 gap-2">
            <div className="bg-white/20 rounded-xl p-2 text-center">
              <p className="text-lg font-black">{dbUser?.dailyWage ? `₹${dbUser.dailyWage}` : '—'}</p>
              <p className="text-white/70 text-[10px]">Daily Wage</p>
            </div>
            <div className="bg-white/20 rounded-xl p-2 text-center">
              <p className="text-lg font-black capitalize">{dbUser?.availability === 'available' ? '✅' : '⏳'}</p>
              <p className="text-white/70 text-[10px]">Availability</p>
            </div>
            <div className="bg-white/20 rounded-xl p-2 text-center">
              <p className="text-lg font-black">{dbUser?.skills?.length || 0}</p>
              <p className="text-white/70 text-[10px]">Skills</p>
            </div>
          </div>
        </div>
      </div>

      <div className="px-4 -mt-4 max-w-lg mx-auto space-y-4">
        {/* Weather */}
        <WeatherWidget />

        {/* Services Grid */}
        <section>
          <h2 className="section-title">Your Services</h2>
          <div className="grid grid-cols-2 gap-3">
            {serviceCards.map(({ to, icon: Icon, label, desc, bg, text }) => (
              <Link
                key={to}
                to={to}
                className="card-hover flex flex-col gap-3 p-4 active:scale-95"
              >
                <div className={`w-10 h-10 ${bg} rounded-xl flex items-center justify-center`}>
                  <Icon className={`w-5 h-5 ${text}`} />
                </div>
                <div>
                  <p className="font-bold text-gray-800 text-sm">{label}</p>
                  <p className="text-gray-400 text-xs">{desc}</p>
                </div>
                <div className={`flex items-center gap-1 text-xs font-semibold ${text}`}>
                  Open <ChevronRight className="w-3 h-3" />
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* Skill tip */}
        <section className="bg-gradient-to-r from-earth-50 to-amber-50 rounded-2xl p-4 border border-earth-100">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 bg-earth-100 rounded-full flex items-center justify-center text-base">🎯</div>
            <div>
              <p className="font-bold text-earth-800 text-sm">Boost Your Earnings</p>
              <p className="text-earth-600 text-xs mt-0.5 leading-relaxed">
                Workers with tractor operation skills earn 40% more. Watch skill videos to upskill today!
              </p>
              <Link to="/labor/videos" className="text-earth-600 text-xs font-bold mt-2 inline-flex items-center gap-0.5">
                Watch Videos <ChevronRight className="w-3 h-3" />
              </Link>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default LaborDashboard;
