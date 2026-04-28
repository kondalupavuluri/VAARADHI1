import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { userAPI } from '../services/api.service';
import { logout } from '../services/firebase.service';
import { INDIAN_STATES, SKILL_OPTIONS, formatDate, getInitials } from '../utils';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  User, MapPin, Phone, Mail, Star, Edit2, LogOut, Save, X,
  Sprout, Users, Calendar
} from 'lucide-react';
import Spinner from '../components/common/Spinner';

const ProfilePage = () => {
  const { dbUser, updateDbUser } = useAuth();
  const navigate = useNavigate();
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name: dbUser?.name || '',
    bio: dbUser?.bio || '',
    state: dbUser?.location?.state || '',
    district: dbUser?.location?.district || '',
    dailyWage: dbUser?.dailyWage || '',
    availability: dbUser?.availability || 'available',
    skills: dbUser?.skills || [],
  });

  const toggleSkill = (skill) => {
    setForm(p => ({
      ...p,
      skills: p.skills.includes(skill) ? p.skills.filter(s => s !== skill) : [...p.skills, skill],
    }));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await userAPI.updateMe({
        name: form.name,
        bio: form.bio,
        location: { state: form.state, district: form.district },
        skills: form.skills,
        dailyWage: form.dailyWage ? Number(form.dailyWage) : undefined,
        availability: form.availability,
      });
      updateDbUser(res.user);
      toast.success('Profile updated!');
      setEditing(false);
    } catch (e) {
      toast.error(e.message);
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
      toast.success('Logged out');
      navigate('/');
    } catch (e) {
      toast.error('Logout failed');
    }
  };

  const isFarmer = dbUser?.role === 'farmer';
  const accentClass = isFarmer ? 'from-leaf-500 to-leaf-600' : 'from-earth-500 to-earth-600';
  const accentBg = isFarmer ? 'bg-leaf-500' : 'bg-earth-500';

  return (
    <div className="pb-24 animate-fade-in">
      {/* Header */}
      <div className={`bg-gradient-to-br ${accentClass} px-4 pt-6 pb-16 text-white`}>
        <div className="max-w-lg mx-auto flex items-center justify-between">
          <h1 className="text-xl font-black">My Profile</h1>
          {!editing ? (
            <button onClick={() => setEditing(true)} className="flex items-center gap-1.5 bg-white/20 px-3 py-1.5 rounded-lg text-sm font-semibold">
              <Edit2 className="w-3.5 h-3.5" /> Edit
            </button>
          ) : (
            <div className="flex gap-2">
              <button onClick={() => setEditing(false)} className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center">
                <X className="w-4 h-4" />
              </button>
              <button onClick={handleSave} disabled={saving} className="flex items-center gap-1 bg-white text-gray-800 px-3 py-1.5 rounded-lg text-sm font-bold">
                {saving ? <Spinner size="sm" /> : <><Save className="w-3.5 h-3.5" /> Save</>}
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="px-4 -mt-12 max-w-lg mx-auto space-y-4">
        {/* Avatar + Name Card */}
        <div className="bg-white rounded-2xl shadow-lg p-5">
          <div className="flex items-start gap-4">
            <div className={`w-16 h-16 ${accentBg} rounded-2xl flex items-center justify-center text-white text-2xl font-black flex-shrink-0`}>
              {getInitials(dbUser?.name)}
            </div>
            <div className="flex-1 min-w-0">
              {editing ? (
                <input
                  value={form.name}
                  onChange={e => setForm(p => ({ ...p, name: e.target.value }))}
                  className="input-field text-base font-bold py-1.5 mb-2"
                  placeholder="Full Name"
                />
              ) : (
                <h2 className="text-lg font-black text-gray-800">{dbUser?.name}</h2>
              )}
              <div className="flex items-center gap-2 flex-wrap">
                <span className={`badge ${isFarmer ? 'badge-green' : 'badge-amber'} text-xs capitalize`}>
                  {isFarmer ? '👨‍🌾 Farmer' : '👷 Laborer'}
                </span>
                {dbUser?.role === 'labor' && (
                  <span className={`badge ${
                    dbUser?.availability === 'available' ? 'badge-green' :
                    dbUser?.availability === 'busy' ? 'badge-amber' : 'badge-red'
                  } text-xs capitalize`}>
                    {dbUser?.availability?.replace('_', ' ')}
                  </span>
                )}
              </div>
              {dbUser?.createdAt && (
                <p className="text-gray-400 text-xs mt-1 flex items-center gap-1">
                  <Calendar className="w-3 h-3" /> Member since {formatDate(dbUser.createdAt)}
                </p>
              )}
            </div>
          </div>

          {/* Bio */}
          <div className="mt-4">
            {editing ? (
              <textarea
                value={form.bio}
                onChange={e => setForm(p => ({ ...p, bio: e.target.value }))}
                className="input-field text-sm resize-none"
                rows={3}
                placeholder="Write a short bio..."
              />
            ) : dbUser?.bio ? (
              <p className="text-gray-600 text-sm leading-relaxed">{dbUser.bio}</p>
            ) : null}
          </div>
        </div>

        {/* Contact */}
        <div className="card space-y-3">
          <h3 className="font-bold text-gray-700 text-sm">Contact Information</h3>
          {dbUser?.phone && (
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-green-50 rounded-lg flex items-center justify-center flex-shrink-0">
                <Phone className="w-4 h-4 text-green-600" />
              </div>
              <span className="text-gray-700 text-sm">{dbUser.phone}</span>
            </div>
          )}
          {dbUser?.email && (
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-blue-50 rounded-lg flex items-center justify-center flex-shrink-0">
                <Mail className="w-4 h-4 text-blue-600" />
              </div>
              <span className="text-gray-700 text-sm truncate">{dbUser.email}</span>
            </div>
          )}
        </div>

        {/* Location */}
        <div className="card space-y-3">
          <h3 className="font-bold text-gray-700 text-sm">Location</h3>
          {editing ? (
            <div className="space-y-2">
              <select value={form.state} onChange={e => setForm(p => ({ ...p, state: e.target.value }))} className="input-field text-sm py-2">
                <option value="">Select State</option>
                {INDIAN_STATES.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
              <input value={form.district} onChange={e => setForm(p => ({ ...p, district: e.target.value }))} placeholder="District" className="input-field text-sm py-2" />
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-leaf-50 rounded-lg flex items-center justify-center flex-shrink-0">
                <MapPin className="w-4 h-4 text-leaf-600" />
              </div>
              <span className="text-gray-700 text-sm">
                {dbUser?.location?.district ? `${dbUser.location.district}, ` : ''}{dbUser?.location?.state || 'Location not set'}
              </span>
            </div>
          )}
        </div>

        {/* Labor-specific fields */}
        {dbUser?.role === 'labor' && (
          <>
            <div className="card space-y-3">
              <h3 className="font-bold text-gray-700 text-sm">Work Details</h3>
              {editing ? (
                <div className="space-y-3">
                  <div>
                    <label className="label text-xs">Daily Wage (₹)</label>
                    <input type="number" value={form.dailyWage} onChange={e => setForm(p => ({ ...p, dailyWage: e.target.value }))} className="input-field text-sm py-2" placeholder="e.g. 400" />
                  </div>
                  <div>
                    <label className="label text-xs">Availability</label>
                    <select value={form.availability} onChange={e => setForm(p => ({ ...p, availability: e.target.value }))} className="input-field text-sm py-2">
                      <option value="available">Available for Work</option>
                      <option value="busy">Currently Busy</option>
                      <option value="not_available">Not Available</option>
                    </select>
                  </div>
                </div>
              ) : (
                <div className="flex gap-4 text-sm">
                  {dbUser?.dailyWage && (
                    <div>
                      <p className="text-gray-400 text-xs">Daily Wage</p>
                      <p className="font-bold text-gray-800">₹{dbUser.dailyWage}/day</p>
                    </div>
                  )}
                  <div>
                    <p className="text-gray-400 text-xs">Status</p>
                    <p className="font-bold text-gray-800 capitalize">{dbUser?.availability?.replace('_', ' ')}</p>
                  </div>
                </div>
              )}
            </div>

            <div className="card">
              <h3 className="font-bold text-gray-700 text-sm mb-3">Skills</h3>
              {editing ? (
                <div className="flex flex-wrap gap-2">
                  {SKILL_OPTIONS.map(skill => (
                    <button key={skill} type="button" onClick={() => toggleSkill(skill)}
                      className={`px-3 py-1 rounded-full text-xs font-semibold border transition-all ${form.skills.includes(skill) ? 'bg-leaf-500 text-white border-leaf-500' : 'bg-white text-gray-500 border-gray-200'}`}>
                      {skill}
                    </button>
                  ))}
                </div>
              ) : dbUser?.skills?.length ? (
                <div className="flex flex-wrap gap-2">
                  {dbUser.skills.map(s => (
                    <span key={s} className="badge badge-blue text-xs">{s}</span>
                  ))}
                </div>
              ) : (
                <p className="text-gray-400 text-sm">No skills added yet</p>
              )}
            </div>
          </>
        )}

        {/* Rating */}
        {dbUser?.rating?.count > 0 && (
          <div className="card">
            <h3 className="font-bold text-gray-700 text-sm mb-2">Rating</h3>
            <div className="flex items-center gap-2">
              <div className="flex">
                {Array(5).fill(0).map((_, i) => (
                  <Star key={i} className={`w-5 h-5 ${i < Math.round(dbUser.rating.average) ? 'text-yellow-400 fill-yellow-400' : 'text-gray-200 fill-gray-200'}`} />
                ))}
              </div>
              <span className="font-bold text-gray-800">{dbUser.rating.average.toFixed(1)}</span>
              <span className="text-gray-400 text-sm">({dbUser.rating.count} reviews)</span>
            </div>
          </div>
        )}

        {/* Logout */}
        <button
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 py-3 rounded-xl border-2 border-red-200 text-red-600 font-bold text-sm hover:bg-red-50 transition-colors active:scale-95"
        >
          <LogOut className="w-4 h-4" /> Sign Out
        </button>
      </div>
    </div>
  );
};

export default ProfilePage;
