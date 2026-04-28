import React, { useState } from 'react';
import { cropAPI } from '../services/api.service';
import { INDIAN_STATES } from '../utils';
import toast from 'react-hot-toast';
import { Sprout, Star, ChevronRight } from 'lucide-react';
import Spinner from '../components/common/Spinner';

const seasons = [
  { value: 'kharif', label: 'Kharif (June–Oct)', emoji: '🌧️' },
  { value: 'rabi', label: 'Rabi (Nov–Apr)', emoji: '❄️' },
  { value: 'annual', label: 'Annual / Zaid', emoji: '☀️' },
];
const soils = [
  { value: 'loamy', label: 'Loamy', emoji: '🟤' },
  { value: 'clay', label: 'Clay', emoji: '🟫' },
  { value: 'sandy', label: 'Sandy', emoji: '🟡' },
  { value: 'black', label: 'Black (Regur)', emoji: '⚫' },
];
const rainfalls = [
  { value: 'low', label: 'Low (< 600mm)' },
  { value: 'medium', label: 'Medium (600–1200mm)' },
  { value: 'high', label: 'High (> 1200mm)' },
];

const matchColors = { Excellent: 'bg-green-100 text-green-700', Good: 'bg-blue-100 text-blue-700', Fair: 'bg-amber-100 text-amber-700' };

const CropRecommendPage = () => {
  const [form, setForm] = useState({ season: '', soilType: '', rainfall: '', state: '' });
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.season || !form.soilType) {
      toast.error('Select season and soil type');
      return;
    }
    setLoading(true);
    try {
      const res = await cropAPI.recommend(form);
      setResults(res);
    } catch (e) {
      toast.error(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="pb-24 animate-fade-in">
      <div className="hero-gradient px-4 pt-6 pb-8">
        <div className="max-w-lg mx-auto">
          <h1 className="text-xl font-black text-white">Crop Recommendation</h1>
          <p className="text-white/70 text-xs">Get smart suggestions based on your land</p>
        </div>
      </div>

      <div className="px-4 -mt-4 max-w-lg mx-auto space-y-4">
        <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-lg p-5 space-y-5">

          {/* Season */}
          <div>
            <label className="label">Growing Season *</label>
            <div className="grid grid-cols-3 gap-2 mt-1">
              {seasons.map(s => (
                <button key={s.value} type="button" onClick={() => set('season', s.value)}
                  className={`flex flex-col items-center p-3 rounded-xl border-2 text-xs font-semibold transition-all ${form.season === s.value ? 'border-leaf-500 bg-leaf-50 text-leaf-700' : 'border-gray-100 text-gray-500'}`}>
                  <span className="text-xl mb-1">{s.emoji}</span>
                  {s.label.split('(')[0].trim()}
                </button>
              ))}
            </div>
          </div>

          {/* Soil */}
          <div>
            <label className="label">Soil Type *</label>
            <div className="grid grid-cols-2 gap-2 mt-1">
              {soils.map(s => (
                <button key={s.value} type="button" onClick={() => set('soilType', s.value)}
                  className={`flex items-center gap-2 p-3 rounded-xl border-2 text-sm font-semibold transition-all ${form.soilType === s.value ? 'border-leaf-500 bg-leaf-50 text-leaf-700' : 'border-gray-100 text-gray-500'}`}>
                  <span>{s.emoji}</span> {s.label}
                </button>
              ))}
            </div>
          </div>

          {/* Rainfall */}
          <div>
            <label className="label">Average Rainfall</label>
            <div className="space-y-2 mt-1">
              {rainfalls.map(r => (
                <button key={r.value} type="button" onClick={() => set('rainfall', r.value)}
                  className={`w-full text-left px-4 py-2.5 rounded-xl border-2 text-sm font-semibold transition-all ${form.rainfall === r.value ? 'border-leaf-500 bg-leaf-50 text-leaf-700' : 'border-gray-100 text-gray-500'}`}>
                  {r.label}
                </button>
              ))}
            </div>
          </div>

          {/* State */}
          <div>
            <label className="label">Your State</label>
            <select value={form.state} onChange={e => set('state', e.target.value)} className="input-field">
              <option value="">Select State (optional)</option>
              {INDIAN_STATES.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>

          <button type="submit" className="btn-primary w-full flex items-center justify-center gap-2" disabled={loading}>
            {loading ? <Spinner size="sm" color="white" /> : <><Sprout className="w-4 h-4" /> Get Recommendations</>}
          </button>
        </form>

        {/* Results */}
        {results && (
          <div className="space-y-3 animate-slide-up">
            <h2 className="font-black text-gray-800">
              {results.recommendations.length > 0
                ? `${results.recommendations.length} Crops Recommended`
                : 'No strong matches found'}
            </h2>

            {results.recommendations.map((rec, i) => (
              <div key={i} className="card-hover">
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-leaf-100 rounded-xl flex items-center justify-center text-xl">
                      🌾
                    </div>
                    <div>
                      <h3 className="font-bold text-gray-800">{rec.crop}</h3>
                      <span className={`badge text-[10px] ${matchColors[rec.matchLevel]}`}>
                        {rec.matchLevel} Match
                      </span>
                    </div>
                  </div>
                  <div className="flex">
                    {Array(rec.score > 5 ? 5 : rec.score).fill(0).map((_,j) => (
                      <Star key={j} className="w-3.5 h-3.5 text-yellow-400 fill-yellow-400" />
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="bg-gray-50 rounded-lg p-2">
                    <p className="text-gray-400 font-semibold">Seasons</p>
                    <p className="text-gray-700 font-bold capitalize">{rec.details.seasons.join(', ')}</p>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-2">
                    <p className="text-gray-400 font-semibold">Temperature</p>
                    <p className="text-gray-700 font-bold">{rec.details.temp}</p>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-2">
                    <p className="text-gray-400 font-semibold">Best Soil</p>
                    <p className="text-gray-700 font-bold capitalize">{rec.details.soil.join(', ')}</p>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-2">
                    <p className="text-gray-400 font-semibold">Rainfall Need</p>
                    <p className="text-gray-700 font-bold capitalize">{rec.details.rainfall}</p>
                  </div>
                </div>
              </div>
            ))}

            {results.recommendations.length === 0 && (
              <div className="card text-center py-6">
                <p className="text-gray-400 text-sm">Try different season or soil combination</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default CropRecommendPage;
