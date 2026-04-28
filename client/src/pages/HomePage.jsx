import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  Users, TrendingUp, Sprout, Play, MapPin, BarChart3, Award,
  ChevronRight, Star, Wheat, Tractor, Droplets, Sun
} from 'lucide-react';

const farmerServices = [
  { icon: Users, label: 'Hire Labour', desc: 'Find skilled farm workers', color: 'bg-leaf-50 text-leaf-600', path: '/farmer/laborers' },
  { icon: TrendingUp, label: 'Live Prices', desc: 'Real-time crop prices', color: 'bg-amber-50 text-amber-600', path: '/farmer/prices' },
  { icon: Sprout, label: 'Crop Advice', desc: 'Smart recommendations', color: 'bg-green-50 text-green-600', path: '/farmer/crops' },
  { icon: Tractor, label: 'Advanced Farming', desc: 'Modern techniques', color: 'bg-blue-50 text-blue-600', path: '/farmer/advanced' },
  { icon: Play, label: 'Mentor Videos', desc: 'Learn from experts', color: 'bg-red-50 text-red-600', path: '/farmer/videos' },
  { icon: MapPin, label: 'Nearby Centers', desc: 'Agri service centers', color: 'bg-purple-50 text-purple-600', path: '/farmer/centers' },
];

const laborServices = [
  { icon: Wheat, label: 'Get Work', desc: 'Browse farm jobs', color: 'bg-leaf-50 text-leaf-600', path: '/labor/jobs' },
  { icon: BarChart3, label: 'Market Demand', desc: 'Where work is needed', color: 'bg-amber-50 text-amber-600', path: '/labor/market' },
  { icon: Play, label: 'Skill Videos', desc: 'Upgrade your skills', color: 'bg-red-50 text-red-600', path: '/labor/videos' },
  { icon: MapPin, label: 'Training Centers', desc: 'Nearby training', color: 'bg-blue-50 text-blue-600', path: '/labor/centers' },
];

const stats = [
  { label: 'Farmers', value: '50K+', icon: Sprout },
  { label: 'Laborers', value: '2L+', icon: Users },
  { label: 'Jobs Posted', value: '10K+', icon: Award },
  { label: 'States', value: '28', icon: MapPin },
];

const HomePage = () => {
  const navigate = useNavigate();
  const { isAuthenticated, role } = useAuth();

  const handleServiceClick = (path) => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: path } });
    } else {
      navigate(path);
    }
  };

  return (
    <div className="animate-fade-in">
      {/* Hero */}
      <section className="hero-gradient text-white px-4 pt-8 pb-10 relative overflow-hidden">
        {/* Decorative circles */}
        <div className="absolute top-0 right-0 w-40 h-40 bg-white/5 rounded-full -translate-y-16 translate-x-16" />
        <div className="absolute bottom-0 left-0 w-32 h-32 bg-white/5 rounded-full translate-y-10 -translate-x-10" />

        <div className="relative z-10 max-w-lg mx-auto">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
              <Sprout className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className="text-white/70 text-xs font-semibold tracking-widest uppercase">Welcome to</p>
              <h1 className="text-2xl font-black leading-none">
                Kisan <span className="text-earth-300">Setu</span>
              </h1>
            </div>
          </div>

          <h2 className="text-3xl font-black leading-tight mb-2">
            Connecting Farmers<br />& Laborers
          </h2>
          <p className="text-white/80 text-sm mb-6 leading-relaxed">
            India's smart platform for agricultural workforce management, real-time crop prices, and smart farming tools.
          </p>

          <div className="flex gap-3">
            {isAuthenticated ? (
              <button
                onClick={() => navigate(role === 'farmer' ? '/farmer' : '/labor')}
                className="bg-white text-leaf-700 font-bold px-5 py-2.5 rounded-xl flex items-center gap-1.5 text-sm shadow-lg"
              >
                Go to Dashboard <ChevronRight className="w-4 h-4" />
              </button>
            ) : (
              <>
                <button
                  onClick={() => navigate('/login')}
                  className="bg-white text-leaf-700 font-bold px-5 py-2.5 rounded-xl text-sm shadow-lg"
                >
                  Get Started
                </button>
                <button
                  onClick={() => navigate('/login')}
                  className="bg-white/20 text-white font-bold px-5 py-2.5 rounded-xl text-sm border border-white/30"
                >
                  Learn More
                </button>
              </>
            )}
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="px-4 -mt-4 mb-6">
        <div className="max-w-lg mx-auto bg-white rounded-2xl shadow-md p-4 grid grid-cols-4 gap-2">
          {stats.map(({ label, value, icon: Icon }) => (
            <div key={label} className="flex flex-col items-center text-center">
              <Icon className="w-5 h-5 text-leaf-500 mb-1" />
              <span className="text-base font-black text-gray-800">{value}</span>
              <span className="text-[10px] text-gray-500 font-semibold">{label}</span>
            </div>
          ))}
        </div>
      </section>

      <div className="px-4 pb-24 max-w-lg mx-auto space-y-6">
        {/* Farmer Services */}
        <section>
          <div className="flex items-center gap-2 mb-3">
            <Tractor className="w-5 h-5 text-leaf-600" />
            <h2 className="text-lg font-black text-gray-800">For Farmers 👨‍🌾</h2>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {farmerServices.map(({ icon: Icon, label, desc, color, path }) => (
              <button
                key={label}
                onClick={() => handleServiceClick(path)}
                className="card-hover flex flex-col gap-2 p-4 text-left active:scale-95"
              >
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${color}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <p className="font-bold text-gray-800 text-sm">{label}</p>
                  <p className="text-gray-500 text-xs">{desc}</p>
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* Labor Services */}
        <section>
          <div className="flex items-center gap-2 mb-3">
            <Users className="w-5 h-5 text-earth-500" />
            <h2 className="text-lg font-black text-gray-800">For Laborers 👷</h2>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {laborServices.map(({ icon: Icon, label, desc, color, path }) => (
              <button
                key={label}
                onClick={() => handleServiceClick(path)}
                className="card-hover flex flex-col gap-2 p-4 text-left active:scale-95"
              >
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${color}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <p className="font-bold text-gray-800 text-sm">{label}</p>
                  <p className="text-gray-500 text-xs">{desc}</p>
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* CTA Banner */}
        {!isAuthenticated && (
          <section className="bg-gradient-to-r from-earth-400 to-earth-500 rounded-2xl p-5 text-white">
            <div className="flex items-start gap-3">
              <Star className="w-8 h-8 text-earth-200 flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="font-black text-lg mb-1">Join Kisan Setu Today</h3>
                <p className="text-earth-100 text-sm mb-3">
                  Free registration. Connect with thousands of farmers and laborers across India.
                </p>
                <button
                  onClick={() => navigate('/login')}
                  className="bg-white text-earth-600 font-bold px-4 py-2 rounded-xl text-sm"
                >
                  Register Free →
                </button>
              </div>
            </div>
          </section>
        )}
      </div>
    </div>
  );
};

export default HomePage;
