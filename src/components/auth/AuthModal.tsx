import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { supabase } from '../../lib/supabase';
import { Button } from '../ui/Button';
import { 
  X, 
  BookOpen, 
  Lock, 
  Mail, 
  User, 
  AlertCircle, 
  CheckCircle2, 
  Loader2, 
  ArrowRight,
  Sparkles
} from 'lucide-react';

export const AuthModal: React.FC = () => {
  const { authModalOpen, authModalMode, closeAuthModal, openAuthModal, setActiveView } = useApp();

  const [mode, setMode] = useState<'login' | 'signup'>(authModalMode);
  
  // Form fields
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // UI States
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Sync mode state when prop changes
  React.useEffect(() => {
    setMode(authModalMode);
    setErrorMsg('');
    setSuccessMsg('');
  }, [authModalMode, authModalOpen]);

  if (!authModalOpen) return null;

  const handleClose = () => {
    setErrorMsg('');
    setSuccessMsg('');
    closeAuthModal();
  };

  const handleTabSwitch = (newMode: 'login' | 'signup') => {
    setMode(newMode);
    setErrorMsg('');
    setSuccessMsg('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    // Field Validations
    if (!email.trim() || !email.includes('@')) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    if (!password || password.length < 6) {
      setErrorMsg('Password must be at least 6 characters long.');
      return;
    }

    if (mode === 'signup') {
      if (password !== confirmPassword) {
        setErrorMsg('Passwords do not match. Please verify and try again.');
        return;
      }
    }

    setLoading(true);

    try {
      if (mode === 'signup') {
        // Supabase Auth Sign Up
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password: password,
          options: {
            data: {
              full_name: fullName.trim() || email.split('@')[0],
            },
          },
        });

        if (error) {
          setErrorMsg(error.message);
        } else if (data.session) {
          setSuccessMsg('Account created successfully! Welcome to StudyFlow.');
          setTimeout(() => {
            handleClose();
            setActiveView('dashboard');
          }, 1200);
        } else {
          setSuccessMsg('Account created! Please check your email for confirmation link if required, or sign in.');
          setTimeout(() => {
            setMode('login');
          }, 2000);
        }
      } else {
        // Supabase Auth Log In
        const { data, error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password: password,
        });

        if (error) {
          setErrorMsg(error.message || 'Invalid email or password.');
        } else if (data.session) {
          setSuccessMsg('Authentication successful! Loading dashboard...');
          setTimeout(() => {
            handleClose();
            setActiveView('dashboard');
          }, 1000);
        }
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'An unexpected authentication error occurred.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-charcoal-900/50 backdrop-blur-md animate-fadeIn">
      <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-soft-lg border border-gray-100 relative overflow-hidden">
        
        {/* Soft Pastel Background Accent */}
        <div className="absolute -top-12 -right-12 w-40 h-40 bg-pastel-yellowLight rounded-full blur-2xl opacity-60 pointer-events-none" />

        {/* Close Button */}
        <button
          onClick={handleClose}
          className="absolute top-5 right-5 text-gray-400 hover:text-charcoal-900 p-2 rounded-full hover:bg-gray-100 transition-colors z-10"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Logo & Header */}
        <div className="flex items-center gap-3 mb-6 relative z-10">
          <div className="w-10 h-10 rounded-2xl bg-charcoal-800 flex items-center justify-center text-white font-extrabold shadow-sm">
            <BookOpen className="w-5 h-5 text-pastel-yellow" />
          </div>
          <div>
            <h3 className="text-xl font-extrabold text-charcoal-900 tracking-tight flex items-center gap-1">
              StudyFlow
              <span className="w-2 h-2 rounded-full bg-yellow-400 inline-block" />
            </h3>
            <p className="text-xs font-semibold text-gray-400">
              {mode === 'signup' ? 'Create your free student account' : 'Welcome back! Sign in to continue'}
            </p>
          </div>
        </div>

        {/* Tab Switcher (Sign Up vs Log In) */}
        <div className="grid grid-cols-2 gap-1 p-1 bg-gray-100 rounded-full mb-6 relative z-10">
          <button
            type="button"
            onClick={() => handleTabSwitch('signup')}
            className={`py-2 rounded-full text-xs font-bold transition-all ${
              mode === 'signup'
                ? 'bg-white text-charcoal-900 shadow-xs'
                : 'text-gray-500 hover:text-charcoal-900'
            }`}
          >
            Sign Up
          </button>
          <button
            type="button"
            onClick={() => handleTabSwitch('login')}
            className={`py-2 rounded-full text-xs font-bold transition-all ${
              mode === 'login'
                ? 'bg-white text-charcoal-900 shadow-xs'
                : 'text-gray-500 hover:text-charcoal-900'
            }`}
          >
            Log In
          </button>
        </div>

        {/* Banners */}
        {errorMsg && (
          <div className="mb-4 p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center gap-2.5 animate-fadeIn">
            <AlertCircle className="w-4 h-4 flex-shrink-0 text-rose-500" />
            <span>{errorMsg}</span>
          </div>
        )}

        {successMsg && (
          <div className="mb-4 p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2.5 animate-fadeIn">
            <CheckCircle2 className="w-4 h-4 flex-shrink-0 text-emerald-600" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4 relative z-10">
          
          {mode === 'signup' && (
            <div>
              <label className="block text-xs font-bold text-charcoal-800 mb-1">Full Name</label>
              <div className="relative">
                <User className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Mithun Ray"
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl pl-10 pr-3.5 py-2.5 text-sm text-charcoal-900 focus:outline-none focus:ring-2 focus:ring-yellow-300 focus:bg-white transition-all"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-charcoal-800 mb-1">
              Email Address <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="student@university.edu"
                className="w-full bg-gray-50 border border-gray-200 rounded-xl pl-10 pr-3.5 py-2.5 text-sm text-charcoal-900 focus:outline-none focus:ring-2 focus:ring-yellow-300 focus:bg-white transition-all"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-charcoal-800 mb-1">
              Password <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                className="w-full bg-gray-50 border border-gray-200 rounded-xl pl-10 pr-3.5 py-2.5 text-sm text-charcoal-900 focus:outline-none focus:ring-2 focus:ring-yellow-300 focus:bg-white transition-all"
              />
            </div>
          </div>

          {mode === 'signup' && (
            <div>
              <label className="block text-xs font-bold text-charcoal-800 mb-1">
                Confirm Password <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
                <input
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter password"
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl pl-10 pr-3.5 py-2.5 text-sm text-charcoal-900 focus:outline-none focus:ring-2 focus:ring-yellow-300 focus:bg-white transition-all"
                />
              </div>
            </div>
          )}

          {/* Submit Button */}
          <Button
            type="submit"
            variant="pastel-yellow"
            size="lg"
            disabled={loading}
            className="w-full font-bold text-charcoal-900 border border-yellow-300 shadow-pastel hover:scale-[1.02] mt-2 transition-all"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin mr-2" />
                {mode === 'signup' ? 'Creating Account...' : 'Signing In...'}
              </>
            ) : (
              <>
                {mode === 'signup' ? 'Create Free Account' : 'Sign In to Dashboard'}
                <ArrowRight className="w-4 h-4 ml-1" />
              </>
            )}
          </Button>

        </form>

        {/* Footer switch prompt */}
        <div className="mt-6 pt-4 border-t border-gray-100 text-center text-xs text-gray-500 font-medium">
          {mode === 'signup' ? (
            <p>
              Already have an account?{' '}
              <button
                type="button"
                onClick={() => handleTabSwitch('login')}
                className="font-bold text-charcoal-900 underline hover:text-yellow-600 ml-0.5"
              >
                Log in here
              </button>
            </p>
          ) : (
            <p>
              Don't have an account yet?{' '}
              <button
                type="button"
                onClick={() => handleTabSwitch('signup')}
                className="font-bold text-charcoal-900 underline hover:text-yellow-600 ml-0.5"
              >
                Sign up free
              </button>
            </p>
          )}
        </div>

      </div>
    </div>
  );
};
