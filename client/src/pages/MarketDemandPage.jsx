import React, { useState } from 'react';
import { BarChart3, MapPin, TrendingUp, Users, ArrowUpRight } from 'lucide-react';

const demandData = [
  { state: 'Punjab', demand: 95, crops: ['Wheat', 'Rice'], season: 'Rabi', workers: '45,000+', wage: '₹500–700/day', trend: 'up' },
  { state: 'Haryana', demand: 88, crops: ['Wheat', 'Sugarcane'], season: 'Rabi', workers: '32,000+', wage: '₹480–650/day', trend: 'up' },
  { state: 'Maharashtra', demand: 82, crops: ['Cotton', 'Sugarcane'], season: 'Kharif', workers: '60,000+', wage: '₹350–500/day', trend: 'stable' },
  { state: 'Uttar Pradesh', demand: 78, crops: ['Wheat', 'Sugarcane'], season: 'Rabi', workers: '80,000+', wage: '₹300–450/day', trend: 'up' },
  { state: 'Gujarat', demand: 72, crops: ['Cotton', 'Groundnut'], season: 'Kharif', workers: '28,000+', wage: '₹400–600/day', trend: 'stable' },
  { state: 'Andhra Pradesh', demand: 68, crops: ['Rice', 'Chilli'], season: 'Kharif', workers: '40,000+', wage: '₹320–480/day', trend: 'up' },
  { state: 'Karnataka', demand: 65, crops: ['Rice', 'Maize'], season: 'Kharif', workers: '35,000+', wage: '₹350–500/day', trend: 'down' },
  { state: 'West Bengal', demand: 60, crops: ['Rice', 'Jute'], season: 'Kharif', workers: '50,000+', wage: '₹280–420/day', trend: 'stable' },
];

const trendIcon = (t) => t === 'up' ? '📈' : t === 'down' ? '📉' : '➡️';
const trendColor = (t) => t === 'up' ? 'text-green-600' : t === 'down' ? 'text-red-600' : 'text-gray-500';

const DemandBar = ({ pct }) => (
  <div className="w-full bg-gray-100 rounded-full h-2 mt-1">
    <div
      className={`h-2 rounded-full transition-all ${pct >= 80 ? 'bg-green-500' : pct >= 60 ? 'bg-amber-400' : 'bg-red-400'}`}
      style={{ width: `${pct}%` }}
    />
  </div>
);

const MarketDemandPage = () => {
  const [sortBy, setSortBy] = useState('demand');

  const sorted = [...demandData].sort((a, b) =>
    sortBy === 'demand' ? b.demand - a.demand : a.state.localeCompare(b.state)
  );

  const topState = demandData.reduce((a, b) => (a.demand > b.demand ? a : b));

  return (
    <div className="pb-24 animate-fade-in">
      <div className="bg-gradient-to-br from-earth-600 to-earth-500 px-4 pt-6 pb-8 text-white">
        <div className="max-w-lg mx-auto">
          <h1 className="text-xl font-black">Market Demand</h1>
          <p className="text-white/70 text-xs">Labor demand across India — find where work is</p>
        </div>
      </div>

      <div className="px-4 -mt-4 max-w-lg mx-auto space-y-4">
        {/* Highlight Banner */}
        <div className="card bg-gradient-to-r from-amber-50 to-orange-50 border-amber-100">
          <div className="flex items-start gap-3">
            <span className="text-2xl">🔥</span>
            <div>
              <p className="font-black text-gray-800 text-sm">Highest Demand Right Now</p>
              <p className="text-amber-700 font-bold">{topState.state}</p>
              <p className="text-gray-500 text-xs mt-0.5">
                {topState.workers} workers needed • {topState.wage}
              </p>
              <div className="flex flex-wrap gap-1 mt-2">
                {topState.crops.map(c => (
                  <span key={c} className="badge badge-amber text-[10px]">{c}</span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Sort Toggle */}
        <div className="flex items-center gap-2">
          <span className="text-xs text-gray-500 font-semibold">Sort by:</span>
          <button
            onClick={() => setSortBy('demand')}
            className={`px-3 py-1 rounded-full text-xs font-bold border ${sortBy === 'demand' ? 'bg-earth-500 text-white border-earth-500' : 'border-gray-200 text-gray-500'}`}
          >
            Demand
          </button>
          <button
            onClick={() => setSortBy('state')}
            className={`px-3 py-1 rounded-full text-xs font-bold border ${sortBy === 'state' ? 'bg-earth-500 text-white border-earth-500' : 'border-gray-200 text-gray-500'}`}
          >
            State A–Z
          </button>
        </div>

        {/* Demand Cards */}
        {sorted.map((item, i) => (
          <div key={item.state} className="card-hover">
            <div className="flex items-start justify-between mb-1">
              <div className="flex items-center gap-2">
                <span className="text-base font-black text-gray-300">#{i + 1}</span>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-bold text-gray-800 text-sm">{item.state}</h3>
                    <span className="text-base">{trendIcon(item.trend)}</span>
                  </div>
                  <p className="text-gray-400 text-xs">{item.season} season</p>
                </div>
              </div>
              <div className="text-right">
                <span className={`text-base font-black ${item.demand >= 80 ? 'text-green-600' : item.demand >= 60 ? 'text-amber-500' : 'text-red-500'}`}>
                  {item.demand}%
                </span>
                <p className="text-gray-400 text-[10px]">demand</p>
              </div>
            </div>

            <DemandBar pct={item.demand} />

            <div className="flex flex-wrap gap-3 mt-3 text-xs">
              <span className="flex items-center gap-1 text-gray-500">
                <Users className="w-3 h-3 text-leaf-500" /> {item.workers} needed
              </span>
              <span className="flex items-center gap-1 text-gray-500">
                <TrendingUp className="w-3 h-3 text-amber-500" /> {item.wage}
              </span>
            </div>

            <div className="flex flex-wrap gap-1 mt-2">
              {item.crops.map(c => (
                <span key={c} className="badge badge-green text-[10px]">{c}</span>
              ))}
            </div>
          </div>
        ))}

        <div className="card bg-gray-50">
          <p className="text-xs text-gray-400 text-center">
            📊 Data updated weekly based on mandi activity & agricultural reports. Verify locally before traveling.
          </p>
        </div>
      </div>
    </div>
  );
};

export default MarketDemandPage;
