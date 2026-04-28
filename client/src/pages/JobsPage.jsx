import React, { useState, useEffect, useCallback } from 'react';
import { jobAPI } from '../services/api.service';
import { formatINR, formatRelativeTime, getStatusColor, WORK_TYPES, INDIAN_STATES } from '../utils';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import {
  Briefcase, MapPin, Calendar, Filter, Search, ChevronDown,
  Clock, IndianRupee, Users, CheckCircle, X
} from 'lucide-react';
import { SkeletonCard } from '../components/common/Spinner';

const JobCard = ({ job, onApply, applying }) => {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="card-hover animate-slide-up">
      <div className="flex items-start justify-between mb-2">
        <div className="flex-1">
          <h3 className="font-bold text-gray-800 text-sm">{job.title}</h3>
          <p className="text-gray-500 text-xs mt-0.5">
            Posted by {job.farmer?.name} • {formatRelativeTime(job.createdAt)}
          </p>
        </div>
        <span className={`badge ${getStatusColor(job.status)} ml-2 flex-shrink-0`}>
          {job.status}
        </span>
      </div>

      <div className="flex flex-wrap gap-3 mb-3">
        <div className="flex items-center gap-1 text-xs text-gray-600">
          <MapPin className="w-3 h-3 text-leaf-500" />
          {job.location?.district ? `${job.location.district}, ` : ''}{job.location?.state}
        </div>
        <div className="flex items-center gap-1 text-xs text-gray-600">
          <IndianRupee className="w-3 h-3 text-amber-500" />
          {formatINR(job.wage?.amount)}/{job.wage?.unit?.replace('per_', '')}
        </div>
        <div className="flex items-center gap-1 text-xs text-gray-600">
          <Users className="w-3 h-3 text-sky-500" />
          {job.laborersNeeded} workers needed
        </div>
        <div className="flex items-center gap-1 text-xs text-gray-600">
          <Calendar className="w-3 h-3 text-purple-500" />
          {new Date(job.startDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
        </div>
      </div>

      {job.skills?.length > 0 && (
        <div className="flex flex-wrap gap-1 mb-3">
          {job.skills.map(skill => (
            <span key={skill} className="badge badge-blue text-[10px]">{skill}</span>
          ))}
        </div>
      )}

      {expanded && (
        <p className="text-gray-600 text-xs mb-3 leading-relaxed">{job.description}</p>
      )}

      <div className="flex items-center gap-2">
        <button
          onClick={() => setExpanded(!expanded)}
          className="flex items-center gap-1 text-xs text-gray-500 font-semibold"
        >
          {expanded ? 'Less' : 'Details'} <ChevronDown className={`w-3 h-3 transition-transform ${expanded ? 'rotate-180' : ''}`} />
        </button>
        <div className="flex-1" />
        {job.status === 'open' && (
          <button
            onClick={() => onApply(job._id)}
            disabled={applying === job._id}
            className="btn-primary py-1.5 px-4 text-xs"
          >
            {applying === job._id ? 'Applying...' : 'Apply Now'}
          </button>
        )}
      </div>
    </div>
  );
};

const JobsPage = () => {
  const { role } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(null);
  const [showFilter, setShowFilter] = useState(false);
  const [filters, setFilters] = useState({ state: '', workType: '' });
  const [searchTerm, setSearchTerm] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState(null);

  const loadJobs = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: 10, ...filters };
      if (filters.state) params.state = filters.state;
      if (filters.workType) params.workType = filters.workType;

      const response = await jobAPI.getAll(params);
      setJobs(prev => page === 1 ? response.jobs : [...prev, ...response.jobs]);
      setPagination(response.pagination);
    } catch (error) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  }, [page, filters]);

  useEffect(() => {
    loadJobs();
  }, [loadJobs]);

  const handleApply = async (jobId) => {
    setApplying(jobId);
    try {
      await jobAPI.apply(jobId, {});
      toast.success('Applied successfully!');
      loadJobs();
    } catch (error) {
      toast.error(error.message);
    } finally {
      setApplying(null);
    }
  };

  const handleFilterApply = () => {
    setPage(1);
    setJobs([]);
    setShowFilter(false);
    loadJobs();
  };

  const filteredJobs = searchTerm
    ? jobs.filter(j =>
        j.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        j.location?.state?.toLowerCase().includes(searchTerm.toLowerCase())
      )
    : jobs;

  return (
    <div className="pb-24 animate-fade-in">
      {/* Header */}
      <div className={`${role === 'farmer' ? 'hero-gradient' : 'bg-gradient-to-br from-earth-600 to-earth-500'} px-4 pt-6 pb-8 text-white`}>
        <div className="max-w-lg mx-auto">
          <h1 className="text-xl font-black mb-1">
            {role === 'farmer' ? 'My Posted Jobs' : 'Find Work'}
          </h1>
          <p className="text-white/70 text-sm">
            {role === 'labor' ? 'Browse available farm jobs' : 'Manage your job listings'}
          </p>
        </div>
      </div>

      <div className="px-4 -mt-4 max-w-lg mx-auto space-y-3">
        {/* Search + Filter */}
        <div className="flex gap-2">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              placeholder="Search jobs..."
              className="input-field pl-9 py-2 text-sm"
            />
          </div>
          <button
            onClick={() => setShowFilter(!showFilter)}
            className={`px-3 py-2 rounded-xl border font-semibold text-sm flex items-center gap-1 ${
              showFilter || filters.state || filters.workType
                ? 'bg-leaf-50 border-leaf-300 text-leaf-700'
                : 'border-gray-200 text-gray-600'
            }`}
          >
            <Filter className="w-4 h-4" />
            Filter
          </button>
        </div>

        {/* Filter Panel */}
        {showFilter && (
          <div className="card space-y-3 animate-slide-up">
            <div className="flex items-center justify-between">
              <p className="font-bold text-gray-800 text-sm">Filters</p>
              <button onClick={() => { setFilters({ state: '', workType: '' }); setShowFilter(false); setPage(1); setJobs([]); }}>
                <X className="w-4 h-4 text-gray-400" />
              </button>
            </div>

            <div>
              <label className="label text-xs">State</label>
              <select
                value={filters.state}
                onChange={e => setFilters(p => ({ ...p, state: e.target.value }))}
                className="input-field text-sm py-2"
              >
                <option value="">All States</option>
                {INDIAN_STATES.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>

            <div>
              <label className="label text-xs">Work Type</label>
              <select
                value={filters.workType}
                onChange={e => setFilters(p => ({ ...p, workType: e.target.value }))}
                className="input-field text-sm py-2"
              >
                <option value="">All Types</option>
                {WORK_TYPES.map(w => <option key={w.value} value={w.value}>{w.label}</option>)}
              </select>
            </div>

            <button onClick={handleFilterApply} className="btn-primary w-full py-2 text-sm">
              Apply Filters
            </button>
          </div>
        )}

        {/* Job Count */}
        {!loading && (
          <p className="text-xs text-gray-500 font-medium">
            {filteredJobs.length} job{filteredJobs.length !== 1 ? 's' : ''} found
          </p>
        )}

        {/* Job List */}
        {loading && page === 1 ? (
          Array(4).fill(0).map((_, i) => <SkeletonCard key={i} />)
        ) : filteredJobs.length === 0 ? (
          <div className="text-center py-12">
            <Briefcase className="w-12 h-12 text-gray-200 mx-auto mb-3" />
            <p className="text-gray-500 font-semibold">No jobs found</p>
            <p className="text-gray-400 text-sm">Try adjusting your filters</p>
          </div>
        ) : (
          <>
            {filteredJobs.map(job => (
              <JobCard key={job._id} job={job} onApply={handleApply} applying={applying} />
            ))}

            {pagination && page < pagination.pages && (
              <button
                onClick={() => setPage(p => p + 1)}
                className="btn-outline w-full"
                disabled={loading}
              >
                {loading ? 'Loading...' : 'Load More'}
              </button>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default JobsPage;
