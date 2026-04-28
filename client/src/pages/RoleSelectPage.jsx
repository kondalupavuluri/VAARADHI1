import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { authAPI } from '../services/api.service';
import { getIdToken } from '../services/firebase.service';
import { INDIAN_STATES, SKILL_OPTIONS } from '../utils';
import toast from 'react-hot-toast';
import { Sprout, Users, ChevronRight, MapPin, Star } from 'lucide-react';
import Spinner from '../components/common/Spinner';

const RoleSelectPage = () => {
  const navigate = useNavigate();
  const { refreshUser, firebaseUser } = useAuth();
  const [selectedRole, setSelectedRole] = useState(null);
  const [step, setStep] = useState(1); // 1: role, 2: profile
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    name: firebaseUser?.displayName || '',
    state: '',
    district: '',
    skills: [],
    dailyWage: '',
  });

  const handleRoleSelect = (role) => {
    setSelectedRole(role);
    setStep(2);
  };

  const toggleSkill = (skill) => {
    setFormData(prev => ({
      ...prev,
      skills: prev.skills.includes(skill)
        ? prev.skills.filter(s => s !== skill)
        : [...prev.skills, skill],
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim()) return toast.error('Please enter your name');
    if (!formData.state) return toast.error('Please select your state');

    setLoading(true);
    try {
      const token = await getIdToken();
      await authAPI.setRole({
        role: selectedRole,
        name: formData.name,
        location: {
          state: formData.state,
          district: formData.district,
        },
        skills: formData.skills,
        dailyWage: formData.dailyWage ? Number(formData.dailyWage) : undefined,
        firebaseToken: token,
      });

      await refreshUser();
      toast.success(`Welcome to Kisan Setu as a ${selectedRole === 'farmer' ? 'Farmer' : 'Laborer'}!`);
      navigate(selectedRole === 'farmer' ? '/farmer' : '/labor');
    } catch (error) {
      toast.error(error.message || 'Failed to save profile');
    } finally {
      setLoading(false);
    }
  };

  if (step === 1) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-leaf-50 to-white flex flex-col">
        <div className="hero-gradient px-4 pt-10 pb-16 text-center">
          <Sprout className="w-12 h-12 text-white mx-auto mb-3" />
          <h1 className="text-2xl font-black text-white mb-1">Choose Your Role</h1>
          <p className="text-white/70 text-sm">How will you use Kisan Setu?</p>
        </div>

        <div className="flex-1 px-4 -mt-8 max-w-lg mx-auto w-full">
          <div className="grid grid-cols-1 gap-4 mt-0">

            {/* Farmer Card */}
            <button
              onClick={() => handleRoleSelect('farmer')}
              className="bg-white rounded-2xl shadow-lg p-6 text-left border-2 border-transparent hover:border-leaf-400 transition-all active:scale-98"
            >
              <div className="flex items-start gap-4">
                <div className="w-16 h-16 bg-leaf-100 rounded-2xl flex items-center justify-center text-4xl flex-shrink-0">
                  👨‍🌾
                </div>
                <div>
                  <h2 className="text-xl font-black text-gray-800 mb-1">I'm a Farmer</h2>
                  <p className="text-gray-500 text-sm mb-3">Hire laborers, get crop advice, track prices</p>
                  <div className="flex flex-wrap gap-1.5">
                    {['Hire Labour', 'Crop Prices', 'Weather', 'Videos'].map(tag => (
                      <span key={tag} className="badge-green text-[10px]">{tag}</span>
                    ))}
                  </div>
                </div>
              </div>
              <div className="flex items-center justify-end mt-4 text-leaf-600">
                <span className="text-sm font-bold">Select</span>
                <ChevronRight className="w-4 h-4" />
              </div>
            </button>

            {/* Labor Card */}
            <button
              onClick={() => handleRoleSelect('labor')}
              className="bg-white rounded-2xl shadow-lg p-6 text-left border-2 border-transparent hover:border-earth-400 transition-all active:scale-98"
            >
              <div className="flex items-start gap-4">
                <div className="w-16 h-16 bg-earth-100 rounded-2xl flex items-center justify-center text-4xl flex-shrink-0">
                  👷
                </div>
                <div>
                  <h2 className="text-xl font-black text-gray-800 mb-1">I'm a Laborer</h2>
                  <p className="text-gray-500 text-sm mb-3">Find farm work, learn skills, earn more</p>
                  <div className="flex flex-wrap gap-1.5">
                    {['Find Work', 'Skill Videos', 'Training', 'Attendance'].map(tag => (
                      <span key={tag} className="badge-amber text-[10px]">{tag}</span>
                    ))}
                  </div>
                </div>
              </div>
              <div className="flex items-center justify-end mt-4 text-earth-500">
                <span className="text-sm font-bold">Select</span>
                <ChevronRight className="w-4 h-4" />
              </div>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Step 2: Profile form
  return (
    <div className="min-h-screen bg-gradient-to-br from-leaf-50 to-white">
      <div className={`${selectedRole === 'farmer' ? 'hero-gradient' : 'bg-gradient-to-r from-earth-600 to-earth-500'} px-4 pt-8 pb-14 text-white`}>
        <button onClick={() => setStep(1)} className="text-white/70 text-sm mb-4 flex items-center gap-1">
          ← Back
        </button>
        <div className="text-4xl mb-2">{selectedRole === 'farmer' ? '👨‍🌾' : '👷'}</div>
        <h1 className="text-xl font-black">Complete Your Profile</h1>
        <p className="text-white/70 text-sm">Tell us a bit about yourself</p>
      </div>

      <div className="px-4 -mt-6 pb-8 max-w-lg mx-auto">
        <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-xl p-5 space-y-4 animate-slide-up">

          <div>
            <label className="label">Full Name *</label>
            <input
              type="text"
              value={formData.name}
              onChange={e => setFormData(p => ({ ...p, name: e.target.value }))}
              placeholder="Your full name"
              className="input-field"
              required
            />
          </div>

          <div>
            <label className="label">State *</label>
            <div className="relative">
              <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <select
                value={formData.state}
                onChange={e => setFormData(p => ({ ...p, state: e.target.value }))}
                className="input-field pl-9 appearance-none"
                required
              >
                <option value="">Select State</option>
                {INDIAN_STATES.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </div>

          <div>
            <label className="label">District</label>
            <input
              type="text"
              value={formData.district}
              onChange={e => setFormData(p => ({ ...p, district: e.target.value }))}
              placeholder="Your district (optional)"
              className="input-field"
            />
          </div>

          {selectedRole === 'labor' && (
            <>
              <div>
                <label className="label">Daily Wage Expectation (₹)</label>
                <input
                  type="number"
                  value={formData.dailyWage}
                  onChange={e => setFormData(p => ({ ...p, dailyWage: e.target.value }))}
                  placeholder="e.g. 400"
                  className="input-field"
                  min="0"
                  max="10000"
                />
              </div>

              <div>
                <label className="label flex items-center gap-1">
                  <Star className="w-3.5 h-3.5" /> Skills (select all that apply)
                </label>
                <div className="flex flex-wrap gap-2 mt-2">
                  {SKILL_OPTIONS.map(skill => (
                    <button
                      key={skill}
                      type="button"
                      onClick={() => toggleSkill(skill)}
                      className={`px-3 py-1 rounded-full text-xs font-semibold border transition-all ${
                        formData.skills.includes(skill)
                          ? 'bg-leaf-500 text-white border-leaf-500'
                          : 'bg-white text-gray-600 border-gray-200'
                      }`}
                    >
                      {skill}
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

          <button
            type="submit"
            className={`w-full font-bold py-3 rounded-xl text-white transition-all active:scale-95 ${
              selectedRole === 'farmer' ? 'btn-primary' : 'btn-secondary'
            }`}
            disabled={loading}
          >
            {loading ? <Spinner size="sm" color="white" /> : 'Save & Continue →'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default RoleSelectPage;
