import React, { useState, useEffect, useCallback } from 'react';
import { userAPI } from '../services/api.service';
import { formatINR, getStatusColor, INDIAN_STATES } from '../utils';
import toast from 'react-hot-toast';
import { Search, Filter, Users, Star, Phone, MapPin, X } from 'lucide-react';
import { SkeletonCard } from '../components/common/Spinner';

const LaborerCard = ({ laborer }) => (
  <div className="card-hover">
    <div className="flex items-start gap-3 mb-3">
      <div className="w-12 h-12 rounded-2xl bg-leaf-100 flex items-center justify-center font-black text-leaf-600 text-lg flex-shrink-0">
        {laborer.name?.charAt(0).toUpperCase()}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-gray-800 text-sm truncate">{laborer.name}</h3>
          <span className={`badge ${getStatusColor(laborer.availability)} text-[10px] flex-shrink-0 ml-1`}>
            {laborer.availability?.replace('_', ' ')}
          </span>
        </div>
        <p className="text-gray-500 text-xs flex items-center gap-1 mt-0.5">
          <MapPin className="w-3 h-3" />
          {laborer.location?.district ? `${laborer.location.district}, ` : ''}{laborer.location?.state || 'India'}
        </p>
      </div>
    </div>

    {laborer.skills?.length > 0 && (
      <div className="flex flex-wrap gap-1 mb-3">
        {laborer.skills.slice(0, 4).map(skill => (
          <span key={skill} className="badge badge-blue text-[10px]">{skill}</span>
        ))}
        {laborer.skills.length > 4 && (
          <span className="badge badge-blue text-[10px]">+{laborer.skills.length - 4}</span>
        )}
      </div>
    )}

    <div className="flex items-center justify-between">
      <div className="flex items-center gap-3 text-xs text-gray-500">
        {laborer.dailyWage && (
          <span className="font-semibold text-amber-600">{formatINR(laborer.dailyWage)}/day</span>
        )}
        {laborer.rating?.count > 0 && (
          <span className="flex items-center gap-0.5">
            <Star className="w-3 h-3 text-yellow-400 fill-yellow-400" />
            {laborer.rating.average.toFixed(1)} ({laborer.rating.count})
          </span>
        )}
      </div>
      {laborer.phone && (
        <a href={`tel:${laborer.phone}`} className="flex items-center gap-1 text-xs font-semibold text-leaf-600 bg-leaf-50 px-3 py-1 rounded-full">
          <Phone className="w-3 h-3" /> Call
        </a>
      )}
    </div>

    {laborer.bio && (
      <p className="text-gray-400 text-xs mt-2 leading-relaxed line-clamp-2">{laborer.bio}</p>
    )}
  </div>
);

const LaborersPage = () => {
  const [laborers, setLaborers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showFilter, setShowFilter] = useState(false);
  const [filters, setFilters] = useState({ state: '', availability: '' });
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: 12, ...filters };
      const res = await userAPI.getLaborers(params);
      setLaborers(prev => page === 1 ? res.laborers : [...prev, ...res.laborers]);
      setPagination(res.pagination);
    } catch (e) { toast.error(e.message); }
    finally { setLoading(false); }
  }, [page, filters]);

  useEffect(() => { load(); }, [load]);

  const filtered = search
    ? laborers.filter(l =>
        l.name?.toLowerCase().includes(search.toLowerCase()) ||
        l.skills?.some(s => s.toLowerCase().includes(search.toLowerCase())) ||
        l.location?.state?.toLowerCase().includes(search.toLowerCase())
      )
    : laborers;

  return (
    <div className="pb-24 animate-fade-in">
      <div className="hero-gradient px-4 pt-6 pb-8">
        <div className="max-w-lg mx-auto">
          <h1 className="text-xl font-black text-white">Hire Labour</h1>
          <p className="text-white/70 text-xs">{pagination?.total || 0} laborers available</p>
        </div>
      </div>

      <div className="px-4 -mt-4 max-w-lg mx-auto space-y-3">
        <div className="flex gap-2">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by name or skill..." className="input-field pl-9 py-2 text-sm" />
          </div>
          <button onClick={() => setShowFilter(!showFilter)}
            className={`px-3 py-2 rounded-xl border font-semibold text-sm flex items-center gap-1 ${showFilter ? 'bg-leaf-50 border-leaf-300 text-leaf-700' : 'border-gray-200 text-gray-600'}`}>
            <Filter className="w-4 h-4" />
          </button>
        </div>

        {showFilter && (
          <div className="card space-y-3 animate-slide-up">
            <div className="flex items-center justify-between">
              <p className="font-bold text-gray-800 text-sm">Filters</p>
              <button onClick={() => { setFilters({ state: '', availability: '' }); setPage(1); setLaborers([]); setShowFilter(false); }}>
                <X className="w-4 h-4 text-gray-400" />
              </button>
            </div>
            <div>
              <label className="label text-xs">State</label>
              <select value={filters.state} onChange={e => { setFilters(p => ({ ...p, state: e.target.value })); setPage(1); setLaborers([]); }} className="input-field text-sm py-2">
                <option value="">All States</option>
                {INDIAN_STATES.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className="label text-xs">Availability</label>
              <select value={filters.availability} onChange={e => { setFilters(p => ({ ...p, availability: e.target.value })); setPage(1); setLaborers([]); }} className="input-field text-sm py-2">
                <option value="">Any</option>
                <option value="available">Available</option>
                <option value="busy">Busy</option>
              </select>
            </div>
          </div>
        )}

        {loading && page === 1 ? Array(6).fill(0).map((_,i) => <SkeletonCard key={i} />) :
         filtered.length === 0 ? (
          <div className="text-center py-12">
            <Users className="w-12 h-12 text-gray-200 mx-auto mb-3" />
            <p className="text-gray-500 font-semibold">No laborers found</p>
          </div>
        ) : (
          <>
            {filtered.map(l => <LaborerCard key={l._id} laborer={l} />)}
            {pagination && page < pagination.pages && (
              <button onClick={() => setPage(p => p + 1)} className="btn-outline w-full" disabled={loading}>
                {loading ? 'Loading...' : 'Load More'}
              </button>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default LaborersPage;
