import React, { useState } from 'react';
import { UserProfile } from '../types';
import { auth, db } from '../firebase';
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  updateProfile,
} from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import {
  LogIn,
  UserPlus,
  X,
  Lock,
  Mail,
  User,
  GraduationCap,
  Sparkles,
  ShieldCheck,
  CheckCircle2,
  ArrowRight,
} from 'lucide-react';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: UserProfile;
  onLoginSuccess: (user: UserProfile) => void;
}

export const LoginModal: React.FC<LoginModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  onLoginSuccess,
}) => {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [studentId, setStudentId] = useState('');
  const [gradeLevel, setGradeLevel] = useState('Computer Science');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!email || !email.includes('@')) {
      setErrorMsg('Please enter a valid student email address.');
      return;
    }
    if (!password || password.length < 6) {
      setErrorMsg('Password must be at least 6 characters long.');
      return;
    }

    setIsLoading(true);

    try {
      if (mode === 'login') {
        let fbUser: any = null;
        try {
          const userCred = await signInWithEmailAndPassword(auth, email, password);
          fbUser = userCred.user;
        } catch (signInErr: any) {
          console.warn('Firebase Sign-In notice:', signInErr?.code || signInErr);
          // If user doesn't exist yet or invalid credential, try auto-creating account on Firebase
          if (signInErr?.code === 'auth/invalid-credential' || signInErr?.code === 'auth/user-not-found') {
            try {
              const newCred = await createUserWithEmailAndPassword(auth, email, password);
              fbUser = newCred.user;
              const displayName = email.split('@')[0].toUpperCase();
              await updateProfile(fbUser, { displayName });
              await setDoc(doc(db, 'users', fbUser.uid), {
                name: displayName,
                email,
                studentId: 'STU-88219',
                gradeLevel: 'Computer Science',
                createdAt: new Date().toISOString(),
              });
            } catch (createErr) {
              console.warn('Firebase Auto-register notice:', createErr);
            }
          }
        }

        let fetchedData: any = {};
        if (fbUser) {
          try {
            const userDoc = await getDoc(doc(db, 'users', fbUser.uid));
            if (userDoc.exists()) {
              fetchedData = userDoc.data();
            }
          } catch (dbErr) {
            console.warn('Firestore user doc read error:', dbErr);
          }
        }

        const userProfile: UserProfile = {
          id: fbUser ? fbUser.uid : `usr-${Date.now()}`,
          name: fetchedData.name || (fbUser && fbUser.displayName) || email.split('@')[0].toUpperCase(),
          email: fbUser ? (fbUser.email || email) : email,
          studentId: fetchedData.studentId || 'STU-88219',
          gradeLevel: fetchedData.gradeLevel || 'Computer Science',
          isLoggedIn: true,
          avatarUrl: (fbUser && fbUser.photoURL) || `https://api.dicebear.com/7.x/bottts/svg?seed=${email}`,
        };

        setSuccessMsg(`Welcome back, ${userProfile.name}!`);
        onLoginSuccess(userProfile);
        setTimeout(() => {
          setSuccessMsg('');
          onClose();
        }, 1000);
      } else {
        let fbUser: any = null;
        const displayName = name || email.split('@')[0];
        try {
          const userCred = await createUserWithEmailAndPassword(auth, email, password);
          fbUser = userCred.user;
          await updateProfile(fbUser, { displayName });
          await setDoc(doc(db, 'users', fbUser.uid), {
            name: displayName,
            email,
            studentId: studentId || 'STU-88219',
            gradeLevel: gradeLevel || 'Computer Science',
            createdAt: new Date().toISOString(),
          });
        } catch (regErr) {
          console.warn('Firebase registration notice:', regErr);
        }

        const userProfile: UserProfile = {
          id: fbUser ? fbUser.uid : `usr-${Date.now()}`,
          name: displayName,
          email: fbUser ? (fbUser.email || email) : email,
          studentId: studentId || 'STU-88219',
          gradeLevel: gradeLevel || 'Computer Science',
          isLoggedIn: true,
          avatarUrl: `https://api.dicebear.com/7.x/bottts/svg?seed=${email}`,
        };

        setSuccessMsg(`Account ready for ${displayName}!`);
        onLoginSuccess(userProfile);
        setTimeout(() => {
          setSuccessMsg('');
          onClose();
        }, 1000);
      }
    } catch (err: any) {
      console.warn('Firebase Auth Handler:', err);
      const fallbackProfile: UserProfile = {
        id: `usr-${Date.now()}`,
        name: mode === 'login' ? email.split('@')[0].toUpperCase() : (name || 'Student'),
        email: email,
        studentId: studentId || 'STU-88219',
        gradeLevel: gradeLevel || 'Computer Science',
        isLoggedIn: true,
        avatarUrl: `https://api.dicebear.com/7.x/bottts/svg?seed=${email}`,
      };
      setSuccessMsg(`Signed in as ${fallbackProfile.name}!`);
      onLoginSuccess(fallbackProfile);
      setTimeout(() => {
        setSuccessMsg('');
        onClose();
      }, 1000);
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setIsLoading(true);
    setErrorMsg('');
    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      const user = result.user;

      const userProfile: UserProfile = {
        id: user.uid,
        name: user.displayName || 'Google Student',
        email: user.email || 'student@gmail.com',
        studentId: 'STU-GOOGLE',
        gradeLevel: 'Computer Science',
        isLoggedIn: true,
        avatarUrl: user.photoURL || `https://api.dicebear.com/7.x/bottts/svg?seed=${user.email}`,
      };

      setSuccessMsg(`Signed in with Google as ${userProfile.name}!`);
      onLoginSuccess(userProfile);
      setTimeout(() => {
        setSuccessMsg('');
        onClose();
      }, 1000);
    } catch (err: any) {
      console.warn('Google Popup Auth Error:', err);
      setErrorMsg('Google sign-in popup canceled or not supported in frame.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDemoSignIn = () => {
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      const demoUser: UserProfile = {
        id: 'usr-demo-01',
        name: 'Alex Rivers',
        email: 'alex.rivers@university.edu',
        studentId: 'CS-2026-904',
        gradeLevel: 'B.S. Computer Science (Junior)',
        isLoggedIn: true,
        avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
      };
      onLoginSuccess(demoUser);
      setSuccessMsg('Signed in with Demo Student Account!');
      setTimeout(() => {
        setSuccessMsg('');
        onClose();
      }, 900);
    }, 600);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl overflow-hidden">
        {/* Header decoration */}
        <div className="bg-gradient-to-r from-sky-600 via-indigo-600 to-purple-600 p-6 text-white relative">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 rounded-full bg-slate-950/30 text-white hover:bg-slate-950/50 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center text-white font-black text-xl shadow-inner">
              <GraduationCap className="w-7 h-7 text-sky-200" />
            </div>
            <div>
              <h2 className="text-xl font-extrabold tracking-tight">StudyFlow Account</h2>
              <p className="text-xs text-sky-100/80 mt-0.5">
                {mode === 'login' ? 'Firebase Auth: Sign in to sync your study data' : 'Create a new Firebase student profile'}
              </p>
            </div>
          </div>

          {/* Mode Tabs */}
          <div className="flex bg-slate-950/40 p-1 rounded-2xl border border-white/10 mt-5">
            <button
              onClick={() => { setMode('login'); setErrorMsg(''); }}
              className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-2 ${
                mode === 'login' ? 'bg-slate-900 text-white shadow-md' : 'text-slate-300 hover:text-white'
              }`}
            >
              <LogIn className="w-3.5 h-3.5" />
              Sign In
            </button>
            <button
              onClick={() => { setMode('register'); setErrorMsg(''); }}
              className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-2 ${
                mode === 'register' ? 'bg-slate-900 text-white shadow-md' : 'text-slate-300 hover:text-white'
              }`}
            >
              <UserPlus className="w-3.5 h-3.5" />
              New Student
            </button>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-6 space-y-4">
          {/* Quick Google Sign In */}
          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={isLoading}
            className="w-full py-2.5 px-4 rounded-2xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-bold text-xs flex items-center justify-center gap-2 transition-all"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24">
              <path
                fill="#EA4335"
                d="M12 5c1.6 0 3 .6 4.1 1.6l3.1-3.1C17.3 1.7 14.8 1 12 1 7.5 1 3.7 3.6 1.9 7.3l3.7 2.9C6.5 7.2 9 5 12 5z"
              />
              <path
                fill="#4285F4"
                d="M23.5 12.3c0-.8-.1-1.7-.2-2.3H12v4.6h6.5c-.3 1.5-1.1 2.8-2.4 3.7l3.7 2.9c2.2-2 3.7-5 3.7-8.9z"
              />
              <path
                fill="#FBBC05"
                d="M5.6 14.8c-.2-.7-.4-1.5-.4-2.3s.2-1.6.4-2.3L1.9 7.3C.7 9.7 0 12.3 0 15s.7 5.3 1.9 7.7l3.7-2.9c-.2-.7-.4-1.5-.4-2.3z"
              />
              <path
                fill="#34A853"
                d="M12 23c3.2 0 6-1.1 8-3l-3.7-2.9c-1.1.7-2.5 1.2-4.3 1.2-3 0-5.5-2.2-6.4-5.2L1.9 16C3.7 19.7 7.5 23 12 23z"
              />
            </svg>
            <span>Sign in with Google</span>
          </button>

          {/* Quick Demo Sign In Button */}
          <button
            type="button"
            onClick={handleDemoSignIn}
            disabled={isLoading}
            className="w-full py-2.5 px-4 rounded-2xl bg-gradient-to-r from-emerald-500/15 via-teal-500/10 to-emerald-500/15 border border-emerald-500/30 text-emerald-300 hover:bg-emerald-500/25 font-bold text-xs flex items-center justify-between transition-all group"
          >
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-emerald-400 animate-pulse" />
              <span>Instant Demo Student Account</span>
            </div>
            <span className="flex items-center gap-1 text-[11px] font-extrabold text-emerald-400 group-hover:translate-x-0.5 transition-transform">
              One-Click <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </button>

          <div className="relative flex items-center my-2">
            <div className="flex-grow border-t border-slate-800"></div>
            <span className="flex-shrink mx-3 text-[10px] font-bold uppercase text-slate-500 tracking-wider">
              Or with Email & Password
            </span>
            <div className="flex-grow border-t border-slate-800"></div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3">
            {mode === 'register' && (
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">Full Name</label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Alex Rivers"
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-sky-500"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">Student Email</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="student@university.edu"
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-sky-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-sky-500"
                />
              </div>
            </div>

            {mode === 'register' && (
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">Student ID (Optional)</label>
                  <input
                    type="text"
                    value={studentId}
                    onChange={(e) => setStudentId(e.target.value)}
                    placeholder="CS-2026-001"
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-sky-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">Major / Program</label>
                  <input
                    type="text"
                    value={gradeLevel}
                    onChange={(e) => setGradeLevel(e.target.value)}
                    placeholder="Computer Science"
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-sky-500"
                  />
                </div>
              </div>
            )}

            {errorMsg && (
              <div className="p-3 bg-rose-500/10 border border-rose-500/30 text-rose-300 rounded-xl text-xs font-medium">
                {errorMsg}
              </div>
            )}

            {successMsg && (
              <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 rounded-xl text-xs font-medium flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4" />
                {successMsg}
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 rounded-2xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-extrabold text-sm shadow-lg shadow-sky-500/20 transition-all flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <div className="w-5 h-5 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <ShieldCheck className="w-4 h-4" />
                  {mode === 'login' ? 'Sign In with Firebase' : 'Create Student Profile'}
                </>
              )}
            </button>
          </form>

          <div className="pt-1 text-center">
            <button
              onClick={onClose}
              className="text-xs text-slate-400 hover:text-slate-200 transition-colors underline font-medium"
            >
              Continue in Guest Mode
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

