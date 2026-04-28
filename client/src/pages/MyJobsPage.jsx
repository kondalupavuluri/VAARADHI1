import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { jobAPI } from '../services/api.service';
import { formatINR, formatDate, getStatusColor } from '../utils';
import toast from 'react-hot-toast';
import { Plus, ChevronDown, ChevronUp, User, Phone, Check, X, Briefcase } from 'lucide-react';
import { SkeletonCard } from '../components/common/Spinner';

const ApplicantCard = ({ app, jobId, onUpdate }) => {
  const [loading, setLoading] = useState(false);
  const handle = async (status) => {
    setLoading(true);
    try {
      await jobAPI.updateApplication(jobId, app._id, { status });
      toast.success(`Application ${status}`);
      onUpdate();
    } catch (e) { toast.error(e.message); }
    finally { setLoading(false); }
  };
  return (
    <div className="flex items-center gap-3 py-2 border-b last:border-0">
      <div className="w-9 h-9 rounded-full bg-leaf-100 flex items-center justify-center font-bold text-leaf-700 text-sm flex-shrink-0">
        {app.laborer?.name?.charAt(0) || 'L'}
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-semibold text-gray-800 text-sm truncate">{app.laborer?.name}</p>
        <p className="text-gray-400 text-xs">{app.laborer?.skills?.slice(0,2).join(', ') || 'General Labour'}</p>
      </div>
      <span className={`badge ${getStatusColor(app.status)} flex-shrink-0 text-[10px]`}>{app.status}</span>
      {app.status === 'pending' && (
        <div className="flex gap-1">
          <button onClick={() => handle('accepted')} disabled={loading} className="w-7 h-7 bg-leaf-100 rounded-lg flex items-center justify-center">
            <Check className="w-3.5 h-3.5 text-leaf-600" />
          </button>
          <button onClick={() => handle('rejected')} disabled={loading} className="w-7 h-7 bg-red-100 rounded-lg flex items-center justify-center">
            <X className="w-3.5 h-3.5 text-red-600" />
          </button>
        </div>
      )}
    </div>
  );
};

const MyJobCard = ({ job, onRefresh }) => {
  const [expanded, setExpanded] = useState(false);
  const [closing, setClosing] = useState(false);

  const handleClose = async () => {
    setClosing(true);
    try {
      await jobAPI.updateStatus(job._id, 'closed');
      toast.success('Job closed');
      onRefresh();
    } catch (e) { toast.error(e.message); }
    finally { setClosing(false); }
  };

  return (
    <div className="card">
      <div className="flex items-start justify-between mb-2">
        <div className="flex-1">
          <h3 className="font-bold text-gray-800 text-sm">{job.title}</h3>
          <p className="text-gray-400 text-xs mt-0.5">{job.location?.state} • {formatDate(job.startDate)}</p>
        </div>
        <span className={`badge ${getStatusColor(job.status)} ml-2 flex-shrink-0 text-[10px]`}>{job.status}</span>
      </div>

      <div className="flex items-center gap-4 text-xs text-gray-500 mb-3">
        <span>{formatINR(job.wage?.amount)}/{job.wage?.unit?.replace('per_','')}</span>
        <span>{job.laborersNeeded} workers needed</span>
        <span>{job.applications?.length || 0} applicants</span>
      </div>

      <button onClick={() => setExpanded(!expanded)} className="flex items-center gap-1 text-xs font-semibold text-leaf-600 mb-2">
        {expanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
        {expanded ? 'Hide' : 'View'} Applicants ({job.applications?.length || 0})
      </button>

      {expanded && (
        <div className="bg-gray-50 rounded-xl p-3 mb-3">
          {job.applications?.length === 0 ? (
            <p className="text-gray-400 text-xs text-center py-2">No applicants yet</p>
          ) : (
            job.applications.map(app => (
              <ApplicantCard key={app._id} app={app} jobId={job._id} onUpdate={onRefresh} />
            ))
          )}
        </div>
      )}

      {job.status === 'open' && (
        <button onClick={handleClose} disabled={closing} className="text-red-500 text-xs font-semibold">
          {closing ? 'Closing...' : 'Close Job'}
        </button>
      )}
    </div>
  );
};

const MyJobsPage = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const res = await jobAPI.getMyJobs();
      setJobs(res.jobs);
    } catch (e) { toast.error(e.message); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  return (
    <div className="pb-24 animate-fade-in">
      <div className="hero-gradient px-4 pt-6 pb-8">
        <div className="max-w-lg mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-xl font-black text-white">My Jobs</h1>
            <p className="text-white/70 text-xs">{jobs.length} job{jobs.length !== 1 ? 's' : ''} posted</p>
          </div>
          <Link to="/farmer/jobs/create" className="bg-white text-leaf-700 font-bold px-4 py-2 rounded-xl text-sm flex items-center gap-1">
            <Plus className="w-4 h-4" /> Post Job
          </Link>
        </div>
      </div>

      <div className="px-4 -mt-4 max-w-lg mx-auto space-y-3">
        {loading ? Array(3).fill(0).map((_,i) => <SkeletonCard key={i} />) :
         jobs.length === 0 ? (
          <div className="text-center py-12">
            <Briefcase className="w-12 h-12 text-gray-200 mx-auto mb-3" />
            <p className="text-gray-500 font-semibold">No jobs posted yet</p>
            <Link to="/farmer/jobs/create" className="btn-primary mt-4 inline-flex items-center gap-1 text-sm py-2 px-4">
              <Plus className="w-4 h-4" /> Post Your First Job
            </Link>
          </div>
        ) : jobs.map(job => <MyJobCard key={job._id} job={job} onRefresh={load} />)}
      </div>
    </div>
  );
};

export default MyJobsPage;
