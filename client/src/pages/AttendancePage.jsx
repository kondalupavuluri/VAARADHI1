import React, { useState, useEffect } from 'react';
import { attendanceAPI, jobAPI } from '../services/api.service';
import { useAuth } from '../context/AuthContext';
import { formatDate, formatINR } from '../utils';
import toast from 'react-hot-toast';
import { ClipboardList, Check, X, Clock, ChevronDown } from 'lucide-react';
import { SkeletonCard } from '../components/common/Spinner';

const AttendancePage = () => {
  const { role, dbUser } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [selectedJob, setSelectedJob] = useState('');
  const [attendance, setAttendance] = useState({ records: [], summary: [] });
  const [loading, setLoading] = useState(false);
  const [loadingJobs, setLoadingJobs] = useState(true);
  const [marking, setMarking] = useState({});
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);

  useEffect(() => {
    if (role === 'farmer') loadFarmerJobs();
    else loadLaborAttendance();
  }, [role]);

  const loadFarmerJobs = async () => {
    setLoadingJobs(true);
    try {
      const res = await jobAPI.getMyJobs();
      const activeJobs = res.jobs.filter(j => ['open', 'closed'].includes(j.status));
      setJobs(activeJobs);
      if (activeJobs.length > 0) {
        setSelectedJob(activeJobs[0]._id);
      }
    } catch (e) { toast.error(e.message); }
    finally { setLoadingJobs(false); }
  };

  const loadJobAttendance = async (jobId) => {
    if (!jobId) return;
    setLoading(true);
    try {
      const res = await attendanceAPI.getJobAttendance(jobId, { startDate: selectedDate, endDate: selectedDate });
      setAttendance(res);
    } catch (e) { toast.error(e.message); }
    finally { setLoading(false); }
  };

  const loadLaborAttendance = async () => {
    setLoading(true);
    try {
      const res = await attendanceAPI.getMyAttendance();
      setAttendance(res);
    } catch (e) { toast.error(e.message); }
    finally { setLoading(false); }
  };

  useEffect(() => {
    if (selectedJob && role === 'farmer') loadJobAttendance(selectedJob);
  }, [selectedJob, selectedDate]);

  const markAttendance = async (laborerId, status) => {
    setMarking(p => ({ ...p, [laborerId]: true }));
    try {
      await attendanceAPI.mark({
        jobId: selectedJob,
        laborerId,
        date: selectedDate,
        status,
        hoursWorked: status === 'present' ? 8 : status === 'half_day' ? 4 : 0,
      });
      toast.success(`Marked ${status.replace('_', ' ')}`);
      loadJobAttendance(selectedJob);
    } catch (e) { toast.error(e.message); }
    finally { setMarking(p => ({ ...p, [laborerId]: false })); }
  };

  // Get accepted laborers from selected job
  const selectedJobData = jobs.find(j => j._id === selectedJob);
  const acceptedLaborers = selectedJobData?.applications?.filter(a => a.status === 'accepted') || [];
  const todayRecords = attendance.records || [];

  const getStatus = (laborerId) => {
    const rec = todayRecords.find(r => r.laborer?._id === laborerId || r.laborer === laborerId);
    return rec?.status || null;
  };

  if (role === 'farmer') {
    return (
      <div className="pb-24 animate-fade-in">
        <div className="hero-gradient px-4 pt-6 pb-8">
          <div className="max-w-lg mx-auto">
            <h1 className="text-xl font-black text-white">Attendance</h1>
            <p className="text-white/70 text-xs">Mark daily labor attendance</p>
          </div>
        </div>

        <div className="px-4 -mt-4 max-w-lg mx-auto space-y-4">
          {loadingJobs ? <SkeletonCard /> : jobs.length === 0 ? (
            <div className="card text-center py-8">
              <ClipboardList className="w-10 h-10 text-gray-200 mx-auto mb-2" />
              <p className="text-gray-500 font-semibold text-sm">No active jobs</p>
              <p className="text-gray-400 text-xs">Post a job and accept laborers first</p>
            </div>
          ) : (
            <>
              <div className="card space-y-3">
                <div>
                  <label className="label text-xs">Select Job</label>
                  <select value={selectedJob} onChange={e => setSelectedJob(e.target.value)} className="input-field text-sm py-2">
                    {jobs.map(j => <option key={j._id} value={j._id}>{j.title}</option>)}
                  </select>
                </div>
                <div>
                  <label className="label text-xs">Date</label>
                  <input type="date" value={selectedDate} onChange={e => setSelectedDate(e.target.value)} className="input-field text-sm py-2" max={new Date().toISOString().split('T')[0]} />
                </div>
              </div>

              {/* Attendance Summary */}
              {attendance.summary?.length > 0 && (
                <div className="card">
                  <h3 className="font-bold text-gray-700 text-sm mb-3">Summary for {formatDate(selectedDate)}</h3>
                  <div className="grid grid-cols-3 gap-2">
                    {['present','absent','half_day'].map(s => {
                      const count = attendance.summary.reduce((a,x) => a + (x[s === 'half_day' ? 'halfDay' : s] || 0), 0);
                      return (
                        <div key={s} className={`rounded-xl p-2 text-center ${s==='present'?'bg-green-50':s==='absent'?'bg-red-50':'bg-amber-50'}`}>
                          <p className={`text-xl font-black ${s==='present'?'text-green-600':s==='absent'?'text-red-600':'text-amber-600'}`}>{count}</p>
                          <p className="text-xs text-gray-500 capitalize">{s.replace('_',' ')}</p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Workers List */}
              <div className="card">
                <h3 className="font-bold text-gray-700 text-sm mb-3">
                  Workers ({acceptedLaborers.length})
                </h3>
                {acceptedLaborers.length === 0 ? (
                  <p className="text-gray-400 text-xs text-center py-4">No accepted laborers for this job</p>
                ) : (
                  <div className="space-y-3">
                    {acceptedLaborers.map(app => {
                      const laborer = app.laborer;
                      const status = getStatus(laborer?._id || laborer);
                      return (
                        <div key={app._id} className="flex items-center gap-3 py-2 border-b last:border-0">
                          <div className="w-9 h-9 rounded-full bg-leaf-100 flex items-center justify-center font-bold text-leaf-600 text-sm flex-shrink-0">
                            {laborer?.name?.charAt(0) || 'L'}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-semibold text-gray-800 text-sm truncate">{laborer?.name || 'Laborer'}</p>
                            {status && (
                              <p className={`text-xs capitalize font-medium ${status==='present'?'text-green-600':status==='absent'?'text-red-600':'text-amber-600'}`}>
                                ✓ Marked: {status.replace('_',' ')}
                              </p>
                            )}
                          </div>
                          {marking[laborer?._id] ? (
                            <div className="w-4 h-4 border-2 border-leaf-500 border-t-transparent rounded-full animate-spin" />
                          ) : (
                            <div className="flex gap-1">
                              <button onClick={() => markAttendance(laborer?._id, 'present')}
                                className={`px-2 py-1 rounded-lg text-[10px] font-bold border transition-all ${status==='present'?'bg-green-500 text-white border-green-500':'border-green-300 text-green-600'}`}>
                                Present
                              </button>
                              <button onClick={() => markAttendance(laborer?._id, 'half_day')}
                                className={`px-2 py-1 rounded-lg text-[10px] font-bold border transition-all ${status==='half_day'?'bg-amber-500 text-white border-amber-500':'border-amber-300 text-amber-600'}`}>
                                Half
                              </button>
                              <button onClick={() => markAttendance(laborer?._id, 'absent')}
                                className={`px-2 py-1 rounded-lg text-[10px] font-bold border transition-all ${status==='absent'?'bg-red-500 text-white border-red-500':'border-red-300 text-red-600'}`}>
                                Absent
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    );
  }

  // Labor view
  return (
    <div className="pb-24 animate-fade-in">
      <div className="bg-gradient-to-br from-earth-600 to-earth-500 px-4 pt-6 pb-8">
        <div className="max-w-lg mx-auto">
          <h1 className="text-xl font-black text-white">My Attendance</h1>
          <p className="text-white/70 text-xs">Track your work history & earnings</p>
        </div>
      </div>

      <div className="px-4 -mt-4 max-w-lg mx-auto space-y-3">
        {loading ? Array(4).fill(0).map((_,i) => <SkeletonCard key={i} />) :
         !attendance.records?.length ? (
          <div className="card text-center py-8">
            <ClipboardList className="w-10 h-10 text-gray-200 mx-auto mb-2" />
            <p className="text-gray-500 font-semibold text-sm">No attendance records yet</p>
          </div>
        ) : (
          attendance.records.map((rec, i) => (
            <div key={i} className="card">
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-bold text-gray-800 text-sm">{rec.job?.title || 'Farm Job'}</p>
                  <p className="text-gray-400 text-xs">{formatDate(rec.date)}</p>
                  <p className="text-gray-400 text-xs">Farmer: {rec.farmer?.name}</p>
                </div>
                <div className="text-right">
                  <span className={`badge ${rec.status==='present'?'badge-green':rec.status==='absent'?'badge-red':'badge-amber'} text-[10px]`}>
                    {rec.status.replace('_',' ')}
                  </span>
                  {rec.wageForDay > 0 && (
                    <p className="text-leaf-600 font-bold text-sm mt-1">{formatINR(rec.wageForDay)}</p>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default AttendancePage;
