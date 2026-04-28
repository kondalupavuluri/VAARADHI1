import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import WeatherWidget from '../components/common/WeatherWidget';
import {
  Users, TrendingUp, Sprout, Play, MapPin, ClipboardList,
  Briefcase, ChevronRight, Plus, Bell
} from 'lucide-react';

const serviceCards = [
  { to: '/farmer/laborers', icon: Users, label: 'Hire Labour', desc: 'Find skilled workers', color: 'from-leaf-500 to-leaf-600', bg: 'bg-leaf-50', text: 'text-leaf-600' },
  { to: '/farmer/prices', icon: TrendingUp, label: 'Live Prices', desc: 'Mandi rates today', color: 'from-amber-400 to-amber-500', bg: 'bg-amber-50', text: 'text-amber-600' },
  { to: '/farmer/crops', icon: Sprout, label: 'Crop Advice', desc: 'Smart recommendations', color: 'from-green-500 to-green-600', bg: 'bg-green-50', text: 'text-green-600' },
  { to: '/farmer/videos', icon: Play, label: 'Expert Videos', desc: 'Learn techniques', color: 'from-red-500 to-red-600', bg: 'bg-red-50', text: 'text-red-600' },
  { to: '/farmer/centers', icon: MapPin, label: 'Agri Centers', desc: 'Nearby services', color: 'from-purple-500 to-purple-600', bg: 'bg-purple-50', text: 'text-purple-600' },
  { to: '/farmer/attendance', icon: ClipboardList, label: 'Attendance', desc: 'Track your workers', color: 'from-sky-500 to-sky-600', bg: 'bg-sky-50', text: 'text-sky-600' },
];

const FarmerDashboard = () => {
  const { dbUser } = useAuth();
  const greeting = new Date().getHours() < 12 ? 'Good Morning' : new Date().getHours() < 17 ? 'Good Afternoon' : 'Good Evening';

  return (
    <div className="pb-24 animate-fade-in">
      {/* Header */}
      <div className="hero-gradient px-4 pt-6 pb-8">
        <div className="max-w-lg mx-auto">
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-white/70 text-xs font-semibold">{greeting} 🌱</p>
              <h1 className="text-xl font-black text-white">{dbUser?.name || 'Farmer'}</h1>
              <p className="text-white/60 text-xs mt-0.5">
                📍 {dbUser?.location?.district ? `${dbUser.location.district}, ` : ''}{dbUser?.location?.state || 'India'}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button className="w-9 h-9 bg-white/20 rounded-xl flex items-center justify-center">
                <Bell className="w-5 h-5 text-white" />
              </button>
              <div className="w-9 h-9 bg-white/30 rounded-xl flex items-center justify-center">
                <span className="text-white font-bold text-sm">
                  {dbUser?.name?.charAt(0).toUpperCase() || 'F'}
                </span>
              </div>
            </div>
          </div>

          {/* Quick actions */}
          <div className="flex gap-2">
            <Link
              to="/farmer/jobs/create"
              className="flex-1 bg-white/20 border border-white/30 rounded-xl px-3 py-2 flex items-center gap-2 text-white text-sm font-semibold"
            >
              <Plus className="w-4 h-4" />
              Post Job
            </Link>
            <Link
              to="/farmer/jobs"
              className="flex-1 bg-white/20 border border-white/30 rounded-xl px-3 py-2 flex items-center gap-2 text-white text-sm font-semibold"
            >
              <Briefcase className="w-4 h-4" />
              My Jobs
            </Link>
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

        {/* Tips */}
        <section className="bg-gradient-to-r from-leaf-50 to-green-50 rounded-2xl p-4 border border-leaf-100">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 bg-leaf-100 rounded-full flex items-center justify-center text-base">💡</div>
            <div>
              <p className="font-bold text-leaf-800 text-sm">Farming Tip of the Day</p>
              <p className="text-leaf-600 text-xs mt-0.5 leading-relaxed">
                Use drip irrigation to save up to 60% water while increasing crop yield. Best for vegetable crops during summer.
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default FarmerDashboard;
