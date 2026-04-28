import React, { useState, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  loginWithEmail,
  registerWithEmail,
  setupRecaptcha,
  sendOTP,
} from '../services/firebase.service';
import { authAPI } from '../services/api.service';
import { formatPhoneForFirebase, validatePhone } from '../utils';
import toast from 'react-hot-toast';
import { Sprout, Phone, Mail, Lock, Eye, EyeOff, ArrowLeft, User } from 'lucide-react';
import Spinner from '../components/common/Spinner';

const LoginPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [mode, setMode] = useState('phone'); // 'phone' | 'email'
  const [step, setStep] = useState(1); // For phone: 1=enter phone, 2=enter OTP
  const [isRegister, setIsRegister] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const confirmationRef = useRef(null);

  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');

  const from = location.state?.from || '/';

  const handlePhoneSendOTP = async (e) => {
    e.preventDefault();
    if (!validatePhone(phone)) {
      toast.error('Enter a valid 10-digit Indian mobile number');
      return;
    }

    setLoading(true);
    try {
      const verifier = setupRecaptcha('recaptcha-container');
      if (!verifier) {
        toast.error('Firebase not configured. Please set up Firebase credentials.');
        setLoading(false);
        return;
      }

      const formattedPhone = formatPhoneForFirebase(phone);
      const confirmation = await sendOTP(formattedPhone, verifier);
      confirmationRef.current = confirmation;
      setStep(2);
      toast.success('OTP sent successfully!');
    } catch (error) {
      toast.error(error.message || 'Failed to send OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOTP = async (e) => {
    e.preventDefault();
    if (otp.length !== 6) {
      toast.error('Enter 6-digit OTP');
      return;
    }

    setLoading(true);
    try {
      const result = await confirmationRef.current.confirm(otp);
      const token = await result.user.getIdToken();
      await authAPI.sync({ firebaseToken: token, name, phone: result.user.phoneNumber });
      toast.success('Login successful!');
      navigate('/role-select');
    } catch (error) {
      toast.error('Invalid OTP. Try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleEmailAuth = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error('Please fill all fields');
      return;
    }
    if (isRegister && !name) {
      toast.error('Please enter your name');
      return;
    }

    setLoading(true);
    try {
      let userCredential;
      if (isRegister) {
        userCredential = await registerWithEmail(email, password);
      } else {
        userCredential = await loginWithEmail(email, password);
      }

      const token = await userCredential.user.getIdToken();
      await authAPI.sync({
        firebaseToken: token,
        name: name || userCredential.user.displayName || email.split('@')[0],
        email,
      });

      toast.success(isRegister ? 'Account created!' : 'Welcome back!');
      navigate('/role-select');
    } catch (error) {
      const msg = error.code === 'auth/email-already-in-use' ? 'Email already registered. Please login.'
        : error.code === 'auth/wrong-password' ? 'Incorrect password'
        : error.code === 'auth/user-not-found' ? 'No account found. Please register.'
        : error.message || 'Authentication failed';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-leaf-50 to-white flex flex-col">
      {/* Header */}
      <div className="hero-gradient p-6 pt-10 pb-12">
        <div className="max-w-lg mx-auto">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center">
              <Sprout className="w-7 h-7 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-black text-white">Kisan Setu</h1>
              <p className="text-white/70 text-sm">किसान सेतु</p>
            </div>
          </div>
          <h2 className="text-white text-xl font-bold">
            {isRegister ? 'Create your account' : 'Welcome back!'}
          </h2>
          <p className="text-white/70 text-sm mt-1">
            {isRegister ? 'Join thousands of farmers & laborers' : 'Sign in to continue'}
          </p>
        </div>
      </div>

      {/* Form Card */}
      <div className="flex-1 px-4 -mt-6 max-w-lg mx-auto w-full pb-8">
        <div className="bg-white rounded-2xl shadow-xl p-6 animate-slide-up">

          {/* Phone/OTP Flow */}
          {mode === 'phone' && (
            <>
              {step === 1 ? (
                <form onSubmit={handlePhoneSendOTP} className="space-y-4">
                  <div>
                    <label className="label">Mobile Number</label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm font-semibold">🇮🇳 +91</span>
                      <input
                        type="tel"
                        value={phone}
                        onChange={e => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                        placeholder="9876543210"
                        className="input-field pl-16"
                        required
                      />
                    </div>
                  </div>

                  <div id="recaptcha-container" />

                  <button type="submit" className="btn-primary w-full" disabled={loading}>
                    {loading ? <Spinner size="sm" color="white" /> : 'Send OTP'}
                  </button>
                </form>
              ) : (
                <form onSubmit={handleVerifyOTP} className="space-y-4">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="flex items-center gap-1 text-gray-500 text-sm mb-2"
                  >
                    <ArrowLeft className="w-4 h-4" /> Change number
                  </button>

                  <p className="text-sm text-gray-600 font-medium">
                    OTP sent to <span className="text-leaf-600 font-bold">+91 {phone}</span>
                  </p>

                  <div>
                    <label className="label">Enter OTP</label>
                    <input
                      type="number"
                      value={otp}
                      onChange={e => setOtp(e.target.value.slice(0, 6))}
                      placeholder="6-digit OTP"
                      className="input-field text-center text-xl tracking-widest font-bold"
                      required
                    />
                  </div>

                  <button type="submit" className="btn-primary w-full" disabled={loading}>
                    {loading ? <Spinner size="sm" color="white" /> : 'Verify & Login'}
                  </button>
                </form>
              )}
            </>
          )}

          {/* Email Flow */}
          {mode === 'email' && (
            <form onSubmit={handleEmailAuth} className="space-y-4">
              {isRegister && (
                <div>
                  <label className="label">Full Name</label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="text"
                      value={name}
                      onChange={e => setName(e.target.value)}
                      placeholder="Your full name"
                      className="input-field pl-9"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="label">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="your@email.com"
                    className="input-field pl-9"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="label">Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder="Min 6 characters"
                    className="input-field pl-9 pr-10"
                    required
                    minLength={6}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button type="submit" className="btn-primary w-full" disabled={loading}>
                {loading ? <Spinner size="sm" color="white" /> : isRegister ? 'Create Account' : 'Sign In'}
              </button>

              <p className="text-center text-sm text-gray-600">
                {isRegister ? 'Already have an account?' : "Don't have an account?"}{' '}
                <button
                  type="button"
                  onClick={() => setIsRegister(!isRegister)}
                  className="text-leaf-600 font-bold"
                >
                  {isRegister ? 'Sign In' : 'Register'}
                </button>
              </p>
            </form>
          )}

          {/* Mode Toggle */}
          <div className="mt-4 pt-4 border-t border-gray-100">
            <p className="text-center text-xs text-gray-500 mb-3">Or continue with</p>
            <div className="flex gap-2">
              <button
                onClick={() => { setMode('phone'); setStep(1); }}
                className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-xl text-sm font-semibold border transition-all ${
                  mode === 'phone' ? 'bg-leaf-50 border-leaf-200 text-leaf-700' : 'border-gray-200 text-gray-600'
                }`}
              >
                <Phone className="w-4 h-4" /> Phone OTP
              </button>
              <button
                onClick={() => setMode('email')}
                className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-xl text-sm font-semibold border transition-all ${
                  mode === 'email' ? 'bg-leaf-50 border-leaf-200 text-leaf-700' : 'border-gray-200 text-gray-600'
                }`}
              >
                <Mail className="w-4 h-4" /> Email
              </button>
            </div>
          </div>
        </div>

        <p className="text-center text-xs text-gray-400 mt-4">
          By continuing, you agree to our Terms & Privacy Policy
        </p>
      </div>
    </div>
  );
};

export default LoginPage;
