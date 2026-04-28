import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { jobAPI } from '../services/api.service';
import { WORK_TYPES, INDIAN_STATES, SKILL_OPTIONS } from '../utils';
import toast from 'react-hot-toast';
import { ArrowLeft, Plus, X } from 'lucide-react';
import Spinner from '../components/common/Spinner';

const CreateJobPage = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    title: '',
    description: '',
    cropType: '',
    workType: 'harvesting',
    address: '',
    state: '',
    district: '',
    pincode: '',
    wageAmount: '',
    wageUnit: 'per_day',
    laborersNeeded: '',
    startDate: '',
    endDate: '',
    skills: [],
  });

  const set = (field, value) => setForm(p => ({ ...p, [field]: value }));

  const toggleSkill = (skill) => {
    setForm(p => ({
      ...p,
      skills: p.skills.includes(skill) ? p.skills.filter(s => s !== skill) : [...p.skills, skill],
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title || !form.description || !form.state || !form.wageAmount || !form.laborersNeeded || !form.startDate) {
      toast.error('Please fill all required fields');
      return;
    }
    setLoading(true);
    try {
      await jobAPI.create({
        title: form.title,
        description: form.description,
        cropType: form.cropType,
        workType: form.workType,
        location: { address: form.address, state: form.state, district: form.district, pincode: form.pincode },
        wage: { amount: Number(form.wageAmount), unit: form.wageUnit },
        laborersNeeded: Number(form.laborersNeeded),
        startDate: form.startDate,
        endDate: form.endDate || undefined,
        skills: form.skills,
      });
      toast.success('Job posted successfully!');
      navigate('/farmer/jobs');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="pb-24 animate-fade-in">
      <div className="hero-gradient px-4 pt-6 pb-8">
        <div className="max-w-lg mx-auto flex items-center gap-3">
          <button onClick={() => navigate(-1)} className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center">
            <ArrowLeft className="w-4 h-4 text-white" />
          </button>
          <div>
            <h1 className="text-xl font-black text-white">Post a Job</h1>
            <p className="text-white/70 text-xs">Find skilled laborers for your farm</p>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="px-4 -mt-4 max-w-lg mx-auto space-y-4">
        <div className="bg-white rounded-2xl shadow-lg p-5 space-y-4">
          <h2 className="font-bold text-gray-700 text-sm border-b pb-2">Job Details</h2>

          <div>
            <label className="label">Job Title *</label>
            <input value={form.title} onChange={e => set('title', e.target.value)} placeholder="e.g. Wheat Harvesting Workers Needed" className="input-field" required />
          </div>

          <div>
            <label className="label">Description *</label>
            <textarea value={form.description} onChange={e => set('description', e.target.value)} placeholder="Describe the work, requirements, timings..." className="input-field min-h-[100px] resize-none" rows={4} required />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Work Type</label>
              <select value={form.workType} onChange={e => set('workType', e.target.value)} className="input-field">
                {WORK_TYPES.map(w => <option key={w.value} value={w.value}>{w.label}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Crop Type</label>
              <input value={form.cropType} onChange={e => set('cropType', e.target.value)} placeholder="e.g. Wheat, Rice" className="input-field" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-lg p-5 space-y-4">
          <h2 className="font-bold text-gray-700 text-sm border-b pb-2">Location</h2>
          <div>
            <label className="label">State *</label>
            <select value={form.state} onChange={e => set('state', e.target.value)} className="input-field" required>
              <option value="">Select State</option>
              {INDIAN_STATES.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">District</label>
              <input value={form.district} onChange={e => set('district', e.target.value)} placeholder="District" className="input-field" />
            </div>
            <div>
              <label className="label">Pincode</label>
              <input value={form.pincode} onChange={e => set('pincode', e.target.value.replace(/\D/g, '').slice(0, 6))} placeholder="6-digit" className="input-field" />
            </div>
          </div>
          <div>
            <label className="label">Full Address</label>
            <input value={form.address} onChange={e => set('address', e.target.value)} placeholder="Village / Town name" className="input-field" />
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-lg p-5 space-y-4">
          <h2 className="font-bold text-gray-700 text-sm border-b pb-2">Wage & Workers</h2>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Wage Amount (₹) *</label>
              <input type="number" value={form.wageAmount} onChange={e => set('wageAmount', e.target.value)} placeholder="e.g. 400" className="input-field" min="0" required />
            </div>
            <div>
              <label className="label">Per</label>
              <select value={form.wageUnit} onChange={e => set('wageUnit', e.target.value)} className="input-field">
                <option value="per_day">Day</option>
                <option value="per_hour">Hour</option>
                <option value="fixed">Fixed</option>
              </select>
            </div>
          </div>
          <div>
            <label className="label">Workers Needed *</label>
            <input type="number" value={form.laborersNeeded} onChange={e => set('laborersNeeded', e.target.value)} placeholder="e.g. 5" className="input-field" min="1" required />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Start Date *</label>
              <input type="date" value={form.startDate} onChange={e => set('startDate', e.target.value)} className="input-field" required />
            </div>
            <div>
              <label className="label">End Date</label>
              <input type="date" value={form.endDate} onChange={e => set('endDate', e.target.value)} className="input-field" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-lg p-5">
          <h2 className="font-bold text-gray-700 text-sm border-b pb-2 mb-3">Required Skills (optional)</h2>
          <div className="flex flex-wrap gap-2">
            {SKILL_OPTIONS.map(skill => (
              <button key={skill} type="button" onClick={() => toggleSkill(skill)}
                className={`px-3 py-1 rounded-full text-xs font-semibold border transition-all ${form.skills.includes(skill) ? 'bg-leaf-500 text-white border-leaf-500' : 'bg-white text-gray-600 border-gray-200'}`}>
                {skill}
              </button>
            ))}
          </div>
        </div>

        <button type="submit" className="btn-primary w-full flex items-center justify-center gap-2" disabled={loading}>
          {loading ? <Spinner size="sm" color="white" /> : <><Plus className="w-4 h-4" /> Post Job</>}
        </button>
      </form>
    </div>
  );
};

export default CreateJobPage;
